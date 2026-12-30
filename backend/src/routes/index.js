import { Router } from 'express'
import rateLimit from 'express-rate-limit'

import { protect, allow, fail } from '../middleware/auth.js'

import * as auth from '../controllers/auth.js'
import * as requests from '../controllers/requests.js'
import * as admissions from '../controllers/admissions.js'

import {
  resources,
  list,
  create,
  update,
  approve
} from '../controllers/resources.js'

import {
  User,
  Course,
  Department,
  ServiceRequest,
  Notification,
  Enrollment,
  Grade,
  Attendance
} from '../models/index.js'

const router = Router()
const limit = rateLimit({
  windowMs: 900000,
  limit: 20
})

// ==========================================
// PUBLIC AUTHENTICATION ROUTES
// ==========================================

router.post('/auth/register', limit, auth.register)
router.post('/auth/login', limit, auth.login)
router.post('/auth/logout', auth.logout)

// ==========================================
// PROTECTED ROUTES
// ==========================================

router.use(protect)

// Restrict applicants to account and admission-related features
router.use((req, res, next) => {
  if (req.user.role === 'applicant') {
    const allowed =
      (req.method === 'GET' &&
        ['/auth/me', '/departments', '/notifications'].includes(req.path)) ||
      (req.method === 'PATCH' &&
        req.path === '/notifications/read-all') ||
      req.path.startsWith('/admissions')

    if (!allowed) {
      throw fail(403, 'Please complete your admission process first')
    }
  }

  next()
})

// ==========================================
// AUTHENTICATED USER ROUTES
// ==========================================

router.get('/auth/me', auth.me)

// ==========================================
// ADMISSION ROUTES
// ==========================================

router.get(
  '/admissions/my-application',
  allow('applicant'),
  admissions.getMyApplication
)

router.post(
  '/admissions',
  allow('applicant'),
  admissions.submitApplication
)
// Admin: view all applications
router.get(
  '/admissions',
  allow('admin'),
  admissions.listApplications
)

// Admin: approve, reject, or mark an application under review
router.patch(
  '/admissions/:id/review',
  allow('admin'),
  admissions.reviewApplication
)

// ==========================================
// SERVICE REQUEST ROUTES
// ==========================================

router.get(
  '/requests',
  allow('student', 'lecturer', 'admin'),
  requests.list
)

router.post(
  '/requests',
  allow('student'),
  requests.create
)

router.patch(
  '/requests/:id/status',
  allow('admin', 'lecturer'),
  requests.setStatus
)

router.patch(
  '/requests/:id/assign',
  allow('admin'),
  requests.assign
)

router.post(
  '/requests/:id/comments',
  allow('student', 'lecturer', 'admin'),
  requests.comment
)


// ==========================================
// UNIVERSITY RESOURCE ROUTES
// ==========================================

for (const [name, resource] of Object.entries(resources)) {
  const readRoles = resource.read || resource.write

  router.get(
    `/${name}`,
    allow(...readRoles),
    list(resource)
  )

  router.post(
    `/${name}`,
    allow(...resource.write),
    create(name, resource)
  )

  router.patch(
    `/${name}/:id`,
    allow(...resource.write),
    update(name, resource)
  )
}
// Approve user accounts
router.patch('/users/:id/approve', allow('admin'), approve)

// ==========================================
// NOTIFICATION ROUTES
// ==========================================

router.get('/notifications', async (req, res) => {
  res.json(
    await Notification.find({
      recipient: req.user._id
    })
      .sort('-createdAt')
      .limit(50)
  )
})

router.patch('/notifications/read-all', async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id },
    { read: true }
  )

  res.json({})
})

// ==========================================
// DASHBOARD ROUTE
// ==========================================

router.get('/dashboard', async (req, res) => {
  const u = req.user

  const mine =
    u.role === 'student'
      ? { submittedBy: u._id }
      : u.role === 'lecturer'
        ? { assignedTo: u._id }
        : {}

  const byStatus = await ServiceRequest.aggregate([
    { $match: mine },
    {
      $group: {
        _id: '$status',
        value: { $sum: 1 }
      }
    }
  ])

  const stats = ['admin', 'management'].includes(u.role)
    ? [
      ['Students', await User.countDocuments({ role: 'student' })],
      ['Lecturers', await User.countDocuments({ role: 'lecturer' })],
      ['Departments', await Department.countDocuments()],
      ['Courses', await Course.countDocuments()]
    ]
    : [
      ['My requests', byStatus.reduce((a, b) => a + b.value, 0)]
    ]

  res.json({
    stats,
    chart: byStatus.map(x => [x._id, x.value])
  })
})
// ==========================================
// LECTURER DASHBOARD ROUTE
// ==========================================

router.get(
  '/lecturer/dashboard',
  allow('lecturer'),
  async (req, res) => {
    const lecturerId = req.user._id

    // 1. Get courses assigned to this lecturer
    const courses = await Course.find({
      lecturer: lecturerId
    }).populate('department', 'name')

    const courseIds = courses.map(course => course._id)

    // 2. Get students enrolled in lecturer's courses
    const enrollments = await Enrollment.find({
      course: { $in: courseIds }
    })
      .populate('student', 'name email studentId')
      .populate('course', 'code title')

    const enrollmentIds = enrollments.map(
      enrollment => enrollment._id
    )

    // 3. Get recorded grades with student and course details
    const grades = await Grade.find({
      enrollment: { $in: enrollmentIds }
    })
      .populate({
        path: 'enrollment',
        populate: [
          {
            path: 'student',
            select: 'name studentId'
          },
          {
            path: 'course',
            select: 'code title'
          }
        ]
      })
      .sort('-createdAt')

    // 4. Calculate pending grades
    const gradedEnrollmentIds = new Set(
      grades.map(grade =>
        String(grade.enrollment?._id)
      )
    )

    const pendingGrades = enrollments.filter(
      enrollment =>
        !gradedEnrollmentIds.has(String(enrollment._id))
    ).length

    // 5. Get attendance records
    const attendance = await Attendance.find({
      enrollment: { $in: enrollmentIds }
    }).sort('-date')

    const presentCount = attendance.filter(
      record => record.status === 'present'
    ).length

    const attendanceRate = attendance.length
      ? Math.round(
        (presentCount / attendance.length) * 100
      )
      : null

    // 6. Calculate unique enrolled students
    const totalStudents = new Set(
      enrollments
        .map(enrollment =>
          enrollment.student?._id?.toString()
        )
        .filter(Boolean)
    ).size

    // 7. Return dashboard information
    res.json({
      stats: {
        totalCourses: courses.length,
        totalStudents,
        pendingGrades,
        attendanceRate
      },

      courses,
      enrollments,
      grades,
      attendance
    })
  }
)
export default router
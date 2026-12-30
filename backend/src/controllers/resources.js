
import bcrypt from 'bcrypt'
import {
  User,
  Department,
  Course,
  Enrollment,
  Grade,
  Attendance,
  Announcement
} from '../models/index.js'
import { fail } from '../middleware/auth.js'

const courseIds = user =>
  Course.find({ lecturer: user._id }).distinct('_id')

// Controls which records each role can access
const enrollmentScope = async user =>
  user.role === 'admin'
    ? {}
    : user.role === 'student'
      ? { student: user._id }
      : user.role === 'lecturer'
        ? { course: { $in: await courseIds(user) } }
        : { _id: null }

const recordScope = async user =>
  user.role === 'admin'
    ? {}
    : {
      enrollment: {
        $in: await Enrollment.find(
          await enrollmentScope(user)
        ).distinct('_id')
      }
    }

const all = () => ({})

const enrolled = {
  path: 'enrollment',
  populate: [
    { path: 'student', select: 'name' },
    { path: 'course', select: 'code' }
  ]
}

export const resources = {
  departments: {
    Model: Department,
    fields: ['name'],
    write: ['admin'],
    scope: all
  },

  courses: {
    Model: Course,
    fields: ['code', 'title', 'department', 'lecturer'],
    write: ['admin'],
    scope: all,
    populate: [
      { path: 'department', select: 'name' },
      { path: 'lecturer', select: 'name' }
    ]
  },

  enrollments: {
    Model: Enrollment,
    fields: ['student', 'course', 'semester'],
    write: ['admin'],
    scope: enrollmentScope,
    populate: [
      { path: 'student', select: 'name' },
      { path: 'course', select: 'code' }
    ]
  },

  grades: {
    Model: Grade,
    fields: ['enrollment', 'score'],
    write: ['admin', 'lecturer'],
    scope: recordScope,
    populate: enrolled
  },

  attendance: {
    Model: Attendance,
    fields: ['enrollment', 'date', 'status'],
    write: ['admin', 'lecturer'],
    scope: recordScope,
    populate: enrolled
  },

  announcements: {
    Model: Announcement,
    fields: ['title', 'body'],
    write: ['admin'],
    scope: all
  },

  users: {
    Model: User,
    fields: ['name', 'email', 'role', 'active'],
    read: ['admin'],
    write: ['admin'],
    scope: all
  }
}

export const list = r => async (req, res) => {
  const records = await r.Model.find(
    await r.scope(req.user)
  )
    .sort('-createdAt')
    .limit(500)
    .populate(r.populate || [])

  res.json(records)
}

export const create = (name, r) => async (req, res) => {
  const data = Object.fromEntries(
    r.fields.map(field => [field, req.body?.[field]])
  )

  if (
    req.user.role === 'lecturer' &&
    !(await Enrollment.exists({
      _id: String(data.enrollment),
      ...await enrollmentScope(req.user)
    }))
  ) {
    throw fail(403, 'This is not your course')
  }

  if (name === 'users') {
    if (String(req.body?.password || '').length < 8) {
      throw fail(400, 'Password needs 8+ characters')
    }

    data.passwordHash = await bcrypt.hash(
      String(req.body.password),
      12
    )
  }

  const doc = await r.Model.create(data)

  res.status(201).json({
    message: 'Record created successfully',
    _id: doc._id
  })
}

// Update an existing record
export const update = (name, r) => async (req, res) => {
  const data = Object.fromEntries(
    r.fields
      .filter(field => req.body?.[field] !== undefined)
      .map(field => [field, req.body[field]])
  )

  if (name === 'users' && req.body?.password) {
    if (String(req.body.password).length < 8) {
      throw fail(400, 'Password needs 8+ characters')
    }

    data.passwordHash = await bcrypt.hash(
      String(req.body.password),
      12
    )
  }

  if (name === 'users' && !Object.keys(data).length) {
    throw fail(400, 'No changes provided')
  }

  if (
    req.user.role === 'lecturer' &&
    data.enrollment &&
    !(await Enrollment.exists({
      _id: String(data.enrollment),
      ...await enrollmentScope(req.user)
    }))
  ) {
    throw fail(403, 'This is not your course')
  }

  const record = await r.Model.findOneAndUpdate(
    {
      _id: req.params.id,
      ...await r.scope(req.user)
    },
    { $set: data },
    {
      new: true,
      runValidators: true
    }
  )

  if (!record) {
    throw fail(404, 'Record not found')
  }

  res.json({
    message: 'Record updated successfully',
    record
  })
}

export async function approve(req, res) {
  await User.findByIdAndUpdate(req.params.id, {
    active: true
  })

  res.json({ message: 'Approved' })
}

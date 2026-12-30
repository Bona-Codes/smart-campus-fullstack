import { randomBytes } from 'node:crypto'

import {
    Admission,
    Department,
    User,
    Notification
} from '../models/index.js'

import { fail } from '../middleware/auth.js'

// ==========================================
// APPLICANT: SUBMIT APPLICATION
// ==========================================

export async function submitApplication(req, res) {
    const {
        phone,
        dateOfBirth,
        address,
        previousSchool,
        qualification,
        graduationYear,
        department,
        program,
        academicYear
    } = req.body ?? {}

    if (
        !phone ||
        !dateOfBirth ||
        !address ||
        !previousSchool ||
        !qualification ||
        !graduationYear ||
        !department ||
        !program ||
        !academicYear
    ) {
        throw fail(400, 'Please complete all required application fields')
    }

    const validDepartment = await Department.findById(department)

    if (!validDepartment) {
        throw fail(400, 'Selected department does not exist')
    }

    const existingApplication = await Admission.findOne({
        applicant: req.user._id
    })

    if (existingApplication) {
        throw fail(409, 'You have already submitted an application')
    }

    const application = await Admission.create({
        applicant: req.user._id,
        phone,
        dateOfBirth,
        address,
        previousSchool,
        qualification,
        graduationYear,
        department,
        program,
        academicYear,
        status: 'Pending'
    })

    res.status(201).json({
        message: 'Admission application submitted successfully',
        application
    })
}

// ==========================================
// APPLICANT: TRACK APPLICATION
// ==========================================

export async function getMyApplication(req, res) {
    const application = await Admission.findOne({
        applicant: req.user._id
    }).populate('department', 'name')

    if (!application) {
        return res.json({
            message: 'You have not started an admission application.',
            application: null
        })
    }

    res.json({ application })
}

// ==========================================
// ADMIN: VIEW ALL APPLICATIONS
// ==========================================

export async function listApplications(req, res) {
    const applications = await Admission.find()
        .populate('applicant', 'name email')
        .populate('department', 'name')
        .populate('reviewedBy', 'name')
        .sort('-createdAt')

    res.json({ applications })
}

// ==========================================
// ADMIN: GENERATE STUDENT ID
// ==========================================

async function generateStudentId() {
    let studentId

    do {
        const year = new Date().getFullYear()
        const randomCode = randomBytes(3).toString('hex').toUpperCase()

        studentId = `STU-${year}-${randomCode}`
    } while (await User.exists({ studentId }))

    return studentId
}

// ==========================================
// ADMIN: REVIEW APPLICATION
// ==========================================


export async function reviewApplication(req, res) {
    const { status, decisionNote = '' } = req.body ?? {}

    const allowedStatuses = [
        'Under Review',
        'Approved',
        'Rejected'
    ]

    if (!allowedStatuses.includes(status)) {
        throw fail(400, 'Invalid admission decision')
    }

    const application = await Admission.findById(req.params.id)

    if (!application) {
        throw fail(404, 'Admission application not found')
    }

    if (['Approved', 'Rejected'].includes(application.status)) {
        throw fail(409, 'This application has already received a final decision')
    }

    let studentId = null

    // Convert the applicant into a student when approved.
    if (status === 'Approved') {
        const applicant = await User.findById(application.applicant)

        if (!applicant || applicant.role !== 'applicant') {
            throw fail(400, 'Applicant account is not valid')
        }

        studentId = await generateStudentId()

        applicant.role = 'student'
        applicant.active = true
        applicant.department = application.department
        applicant.studentId = studentId

        await applicant.save()
    }

    // Update the admission application.
    application.status = status
    application.reviewedBy = req.user._id
    application.reviewedAt = new Date()
    application.decisionNote = decisionNote

    await application.save()

    // Prepare the applicant notification.
    let notificationMessage

    if (status === 'Approved') {
        notificationMessage =
            `Congratulations! Your admission application has been approved. Your Student ID is ${studentId}.`
    } else if (status === 'Rejected') {
        notificationMessage =
            `Your admission application has been rejected. ${decisionNote}`
    } else {
        notificationMessage =
            `Your admission application is now Under Review. ${decisionNote}`
    }

    await Notification.create({
        recipient: application.applicant,
        message: notificationMessage
    })

    res.json({
        message: `Application ${status.toLowerCase()} successfully`,
        application,
        studentId
    })
}

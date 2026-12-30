import mongoose from 'mongoose'
const { Schema, model } = mongoose, id = ref => ({ type: Schema.Types.ObjectId, ref, required: true })
const text = { type: String, required: true, trim: true, maxlength: 2000 }
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }))
export const Department = make('Department', { name: { ...text, unique: true } })
const userSchema = new Schema({
  name: text, email: { ...text, unique: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
  passwordHash: { type: String, required: true, select: false },
  role: {
    type: String,
    enum: ['applicant', 'student', 'lecturer', 'admin', 'management'],
    default: 'student'
  },
  studentId: { type: String, unique: true, sparse: true },
  department: { type: Schema.Types.ObjectId, ref: 'Department' }, active: { type: Boolean, default: false }
}, { timestamps: true })
export const User = model('User', userSchema)

export const Admission = make('Admission', {
  applicant: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },

  phone: {
    type: String,
    required: true,
    trim: true
  },

  dateOfBirth: {
    type: Date,
    required: true
  },

  address: {
    ...text,
    required: true
  },

  previousSchool: {
    ...text,
    required: true
  },

  qualification: {
    type: String,
    required: true,
    trim: true
  },

  graduationYear: {
    type: Number,
    required: true
  },

  department: id('Department'),

  program: {
    type: String,
    required: true,
    trim: true
  },

  academicYear: {
    type: String,
    required: true
  },

  status: {
    type: String,
    enum: ['Draft', 'Pending', 'Under Review', 'Approved', 'Rejected'],
    default: 'Draft'
  },

  reviewedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },

  reviewedAt: {
    type: Date,
    default: null
  },

  decisionNote: {
    type: String,
    default: ''
  }
})

export const Course = make('Course', { code: { ...text, unique: true }, title: text, department: id('Department'), lecturer: id('User') })
const enrollment = new Schema({ student: id('User'), course: id('Course'), semester: text }, { timestamps: true })
enrollment.index({ student: 1, course: 1, semester: 1 }, { unique: true })
export const Enrollment = model('Enrollment', enrollment)
const grade = new Schema({ enrollment: { ...id('Enrollment'), unique: true }, score: { type: Number, required: true, min: 0, max: 100 } }, { timestamps: true })
export const Grade = model('Grade', grade)
const attendance = new Schema({ enrollment: id('Enrollment'), date: { type: Date, required: true }, status: { type: String, enum: ['present', 'absent'], required: true } })
attendance.index({ enrollment: 1, date: 1 }, { unique: true })
export const Attendance = model('Attendance', attendance)
export const Announcement = make('Announcement', { title: text, body: text })
export const Notification = make('Notification', { recipient: id('User'), message: text, read: { type: Boolean, default: false } })
export const ServiceRequest = make('ServiceRequest', {
  title: text, description: text, category: { type: String, enum: ['Academic', 'Dormitory', 'Administrative'], required: true },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  submittedBy: id('User'), assignedTo: { type: Schema.Types.ObjectId, ref: 'User' }, resolution: String,
  status: { type: String, enum: ['Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'], default: 'Pending' },
  history: [{ status: String, at: { type: Date, default: Date.now } }],
  comments: [{ author: String, text: { type: String, maxlength: 1000 }, at: { type: Date, default: Date.now } }]
})

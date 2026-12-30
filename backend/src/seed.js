import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import connect from './config/db.js'
import { User, Department, Course, Enrollment } from './models/index.js'
const password = process.env.SEED_PASSWORD
if (!password || password.length < 8) throw new Error('Set SEED_PASSWORD in .env')
await connect()
if (await User.exists({})) console.log('Database already has users. Nothing changed.')
else {
  const department = await Department.create({ name: 'Computer Engineering' }), passwordHash = await bcrypt.hash(password, 12)
  const [, lecturer, , student] = await User.create(['admin','lecturer','management','student'].map(role => ({ name: `Demo ${role}`, email: `${role}@campus.test`, role, passwordHash, active: true, department: department._id, ...(role === 'student' && { studentId: 'UGR/1001' }) })))
  const course = await Course.create({ code: 'CE301', title: 'Data Structures', department: department._id, lecturer: lecturer._id })
  await Enrollment.create({ student: student._id, course: course._id, semester: '2026/27 I' })
  console.log('Sample data created')
}
await mongoose.disconnect()

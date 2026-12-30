import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
import { fail } from '../middleware/auth.js'
const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', maxAge: 86400000 }
const publicUser = u => ({ _id: u._id, name: u.name, email: u.email, role: u.role })
export async function register(req, res) {
  const { name, email, password } = req.body ?? {}

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !email.trim() ||
    typeof password !== 'string' ||
    password.length < 8
  ) {
    throw fail(400, 'Name, email, and a password of 8+ characters are required')
  }

  const normalizedEmail = email.trim().toLowerCase()

  const existingUser = await User.findOne({ email: normalizedEmail })

  if (existingUser) {
    throw fail(409, 'An account with this email already exists')
  }

  const passwordHash = await bcrypt.hash(password, 12)

  await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'applicant',
    active: true
  })

  res.status(201).json({
    message: 'Applicant account created. You can now sign in.'
  })
}
export async function login(req, res) {
  const { email, password } = req.body ?? {}
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash))) throw fail(401, 'Wrong email or password')
  if (!user.active) throw fail(403, 'Your account is waiting for approval')
  res.cookie('token', jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' }), cookie).json(publicUser(user))
}
export const logout = (req, res) => res.clearCookie('token', cookie).json({ message: 'Signed out' })
export const me = (req, res) => res.json(publicUser(req.user))

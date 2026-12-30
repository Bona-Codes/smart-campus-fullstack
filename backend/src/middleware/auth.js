import jwt from 'jsonwebtoken'
import { User } from '../models/index.js'
export const fail = (status, message) => Object.assign(new Error(message), { status })
export async function protect(req, res, next) {
  try {
    const { id } = jwt.verify(req.cookies.token, process.env.JWT_SECRET)
    req.user = await User.findById(id)
  } catch { throw fail(401, 'Please sign in') }
  if (!req.user?.active) throw fail(401, 'Please sign in')
  next()
}
export const allow = (...roles) => (req, res, next) => { if (!roles.includes(req.user.role)) throw fail(403, 'Not allowed'); next() }

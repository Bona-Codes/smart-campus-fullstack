import { ServiceRequest, Notification, User } from '../models/index.js'
import { fail } from '../middleware/auth.js'
const scope = u => u.role === 'admin' ? {} : u.role === 'student' ? { submittedBy: u._id } : { assignedTo: u._id }
const find = async req => {
  const item = await ServiceRequest.findOne({ _id: req.params.id, ...scope(req.user) })
  if (!item) throw fail(404, 'Request not found')
  return item
}
const tell = (item, message) => Notification.create({ recipient: item.submittedBy, message })
export async function list(req, res) {
  res.json(await ServiceRequest.find(scope(req.user)).sort('-createdAt').limit(100).populate('submittedBy assignedTo', 'name'))
}
export async function create(req, res) {
  const { title, description, category, priority } = req.body ?? {}
  res.status(201).json(await ServiceRequest.create({ title, description, category, priority, submittedBy: req.user._id, history: [{ status: 'Pending' }] }))
}
export async function setStatus(req, res) {
  const item = await find(req), { status, resolution } = req.body ?? {}
  if (['Resolved','Rejected'].includes(status) && !resolution) throw fail(400, 'Write an explanation first')
  item.set({ status, resolution }); item.history.push({ status }); await item.save()
  await tell(item, `"${item.title}" is now ${status}`); res.json(item)
}
export async function assign(req, res) {
  const staff = await User.findById(String(req.body?.assignedTo))
  if (!staff || !staff.active || !['admin','lecturer'].includes(staff.role)) throw fail(400, 'Choose an active staff member')
  const item = await find(req); item.assignedTo = staff._id; await item.save(); res.json(item)
}
export async function comment(req, res) {
  const item = await find(req)
  item.comments.push({ author: req.user.name, text: req.body?.text }); await item.save()
  if (req.user.role !== 'student') await tell(item, `New reply on "${item.title}"`)
  res.json(item)
}

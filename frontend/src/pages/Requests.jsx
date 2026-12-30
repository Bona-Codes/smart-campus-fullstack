import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { useFetch } from '../hooks'
import api from '../services/api'
import Badge from '../components/ui/Badge'
import PageHeader from '../components/ui/PageHeader'
const statuses = ['Pending','Under Review','In Progress','Resolved','Rejected']
export default function Requests() {
  const { role, notify, fail } = useApp(), { data, error, reload } = useFetch('/requests'), staff = useFetch(role === 'admin' ? '/users' : null)
  const [open, setOpen] = useState(null), [adding, setAdding] = useState(false), [filter, setFilter] = useState('')
  const send = (method, url, form) => e => { e.preventDefault(); const el = e.target; api[method](url, Object.fromEntries(new FormData(form || el))).then(() => { el.reset(); setAdding(false); reload(); notify('Saved') }).catch(fail) }
  if (error) return <p role="alert">{error}</p>
  if (!data) return <p>Loading...</p>
  return <><PageHeader title="Requests">{role === 'student' && <button className="btn" onClick={() => setAdding(!adding)}>{adding ? 'Cancel' : 'New request'}</button>}</PageHeader>
    {adding && <form onSubmit={send('post', '/requests')} className="card space-y-3"><input name="title" required className="input" placeholder="Title"/><select name="category" className="input">{['Academic','Dormitory','Administrative'].map(x => <option key={x}>{x}</option>)}</select><select name="priority" defaultValue="Medium" className="input">{['Low','Medium','High'].map(x => <option key={x}>{x}</option>)}</select><textarea name="description" required className="input" placeholder="Describe the problem"/><button className="btn">Submit request</button></form>}
    <select aria-label="Filter by status" className="input" value={filter} onChange={e => setFilter(e.target.value)}><option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
    {!data.length && <p className="card">No requests yet.</p>}
    {data.filter(r => !filter || r.status === filter).map(r => <article key={r._id} className="card space-y-3">
      <button className="flex w-full justify-between gap-3 text-left" onClick={() => setOpen(open === r._id ? null : r._id)}><span>{r.title}<small className="block text-slate-500">{r.category}, {r.priority} priority, {r.submittedBy?.name}</small></span><Badge status={r.status}/></button>
      {open === r._id && <><p>{r.description}</p><p>Assigned to: {r.assignedTo?.name || 'nobody yet'}</p>{r.resolution && <p>Resolution: {r.resolution}</p>}
        <ol className="border-l-2 border-cyan pl-4">{r.history.map(h => <li key={h._id}>{h.status}, {new Date(h.at).toLocaleString()}</li>)}</ol>
        {r.comments.map(x => <p key={x._id}><b>{x.author}:</b> {x.text}</p>)}
        {role !== 'student' && <form onSubmit={send('patch', `/requests/${r._id}/status`)} className="flex flex-wrap gap-2"><select name="status" defaultValue={r.status} className="input">{statuses.map(s => <option key={s}>{s}</option>)}</select><input name="resolution" className="input" placeholder="Explanation (needed to resolve or reject)"/><button className="btn">Update status</button></form>}
        {role === 'admin' && <form onSubmit={send('patch', `/requests/${r._id}/assign`)} className="flex gap-2"><select name="assignedTo" required className="input"><option value="">Choose staff</option>{staff.data?.filter(u => ['admin','lecturer'].includes(u.role)).map(u => <option key={u._id} value={u._id}>{u.name}</option>)}</select><button className="btn">Assign</button></form>}
        <form onSubmit={send('post', `/requests/${r._id}/comments`)} className="flex gap-2"><input name="text" required className="input" placeholder="Write a comment"/><button className="btn">Send</button></form></>}
    </article>)}</>
}

const tone = { Pending:'bg-amber-100 text-amber-800','Under Review':'bg-sky-100 text-sky-800','In Progress':'bg-indigo-100 text-indigo-800',Resolved:'bg-emerald-100 text-emerald-800',Rejected:'bg-rose-100 text-rose-800' }
export default ({ status }) => <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone[status]}`}>{status}</span>

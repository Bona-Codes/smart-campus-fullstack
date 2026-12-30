import { useFetch } from '../hooks'
import api from '../services/api'
import { useApp } from '../context/AppContext'
export default function Notifications() {
  const { data, error, reload } = useFetch('/notifications'), { fail } = useApp()
  return <><h1 className="text-2xl font-bold">Notifications</h1><button className="btn" onClick={() => api.patch('/notifications/read-all').then(reload).catch(fail)}>Mark all as read</button>
    {error && <p role="alert">{error}</p>}{data && !data.length && <p>No notifications yet.</p>}
    {data?.map(n => <p key={n._id} className={`card ${n.read ? 'opacity-60' : ''}`}>{n.message}</p>)}</>
}

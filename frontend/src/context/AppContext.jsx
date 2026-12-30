import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'
const Ctx = createContext(); export const useApp = () => useContext(Ctx)
export function AppProvider({ children }) {
  const [user, setUser] = useState(null), [ready, setReady] = useState(false), [dark, setDark] = useState(false), [toast, setToast] = useState('')
  const notify = m => { setToast(m); setTimeout(() => setToast(''), 3500) }
  const fail = e => notify(e.response?.data?.message || 'Cannot reach the server')
  useEffect(() => { api.get('/auth/me').then(r => setUser(r.data)).catch(() => { }).finally(() => setReady(true)) }, [])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  const logout = () => api.post('/auth/logout').then(() => setUser(null)).catch(fail)
  return <Ctx.Provider value={{ user, setUser, role: user?.role, ready, logout, dark, setDark, notify, fail }}>
    {children}{toast && <div role="status" className="fixed bottom-4 right-4 z-50 rounded-xl bg-teal px-4 py-3 text-white">{toast}</div>}
  </Ctx.Provider>
}

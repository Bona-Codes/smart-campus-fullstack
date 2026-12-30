import { useCallback, useEffect, useState } from 'react'
import api from './services/api'
export function useFetch(url) {
  const [state, set] = useState({ data: null, error: '' })
  const reload = useCallback(() => url && api.get(url).then(r => set({ data: r.data, error: '' })).catch(e => set({ data: null, error: e.response?.data?.message || 'Cannot reach the server' })), [url])
  useEffect(() => { set({ data: null, error: '' }); reload() }, [reload])
  return { ...state, reload }
}

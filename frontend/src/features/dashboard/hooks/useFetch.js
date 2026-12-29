import { useCallback, useEffect, useRef, useState } from 'react'
import { get } from '../api/adsApi'

export function useFetch(url, params) {
  const [result, setResult] = useState({})
  const [lastUpdated, setLastUpdated] = useState(null)
  const [tick, setTick] = useState(0)

  const key = url && JSON.stringify([url, params])
  const reqId = useRef(0)

  useEffect(() => {
    if (!key) return
    const id = ++reqId.current
    const active = () => id === reqId.current

    get(...JSON.parse(key))
      .then((data) => {
        if (!active()) return
        setResult({ key, data })
        setLastUpdated(new Date())
      })
      .catch((e) => {
        if (!active()) return
        const body = e.response?.data
        const error = body?.error
          ? { code: body.error.code, message: body.error.message }
          : !e.response
            ? { code: 'network', message: 'Cannot reach the server' }
            : { code: 'other', message: body?.detail ?? 'Cannot reach the server' }
        setResult({ key, error })
      })
  }, [key, tick])

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  if (!key) return { refresh, lastUpdated }
  const view = result.key === key ? result : { loading: true }
  return { ...view, refresh, lastUpdated }
}
import axios from 'axios'

export const api = axios.create({ baseURL: 'http://localhost:8000', withCredentials: true, timeout: 10000 })

let accessToken = null // memory only, never localStorage
let pending = null
let onExpired = () => {}
export const onSessionExpired = (fn) => { onExpired = fn }

export const setToken = (token) => { accessToken = token }

// one refresh at a time, because each refresh token works only once
export function refreshSession() {
  pending ??= api.post('/auth/refresh')
    .then((res) => setToken(res.data.access_token))
    .finally(() => { pending = null })
  return pending
}



api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(undefined, async (error) => {
  const { config, response } = error
  if (response?.status === 401 && !config.url.startsWith('/auth/') && !config.retried) {
    config.retried = true
    try {
      await refreshSession()
    } catch (e) {
      if (e.response?.status === 401) { setToken(null); onExpired() }
      throw e
    }
    return api(config)
  }
  throw error
})
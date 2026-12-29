import { createContext, useContext, useEffect, useState } from 'react'
import { api, setToken, refreshSession, onSessionExpired } from '../../../shared/api/client'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    refreshSession().then(() => setStatus('in')).catch(() => setStatus('out'))
  }, [])

  useEffect(() => { onSessionExpired(() => setStatus('out')) }, [])

  const login = async (email, password, beforeEnter) => {
    const { data } = await api.post('/auth/login', { email, password })
    setToken(data.access_token)
    await beforeEnter?.()
    setStatus('in')
  }
  const logout = async () => {
    await api.post('/auth/logout')
    setToken(null)
    setStatus('out')
  }

  return <AuthContext.Provider value={{ status, login, logout }}>{children}</AuthContext.Provider>
}
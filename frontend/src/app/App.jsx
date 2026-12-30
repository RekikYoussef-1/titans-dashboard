import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from '../features/auth/hooks/useAuth'
import LoginForm from '../features/auth/components/LoginForm'
import { Logo } from '../features/auth/components/LoginPreview'
import Dashboard from '../features/dashboard/components/Dashboard'
import ErrorState from '../features/dashboard/components/ErrorState'
import { api } from '../shared/api/client'

function Screen() {
  const { status, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState(false)

  useEffect(() => {
    if (status !== 'in') return

    let active = true
    api.get('/auth/me')
      .then(({ data }) => {
        if (active) {
          setEmail(data.email)
          setEmailError(false)
        }
      })
      .catch((error) => {
        console.error('Unable to load signed-in email', error)
        if (active) setEmailError(true)
      })

    return () => {
      active = false
    }
  }, [status])

  if (window.location.pathname !== '/') {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f9fa] p-6 text-[#1f2429]">
        <div className="w-full max-w-md rounded-[18px] border border-[#edf1f4] bg-white p-8 text-center shadow-[0_20px_40px_rgba(15,30,45,.08)]">
          <p className="text-base font-medium">Page not found</p>
          <a
            href="/"
            className="mt-4 inline-flex h-11 items-center rounded-full border border-[#e3e6ea] bg-white px-5 text-sm font-medium text-[#1f2429] hover:bg-[#f7f9fa]"
          >
            Back to home
          </a>
        </div>
      </main>
    )
  }

  if (status === 'loading') return <p className="p-8">Loading...</p>
  if (status === 'out') return <LoginForm />

  const handleLogout = async () => {
    setLogoutError('')
    try {
      await logout()
    } catch (err) {
      console.error(err)
      setLogoutError('Could not log out. Please try again.')
    }
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#0e6e8c] text-white">
              <Logo className="h-4 w-4" />
            </span>
            <div>
              <h1 className="dash-page-title font-semibold leading-tight text-dash-text">Titans Media</h1>
              <p className="text-xs text-[#667079]">Meta Ads &amp; Business Manager</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {email && <span className="text-xs text-dash-muted">{email}</span>}
            {emailError && (
              <span role="status" className="text-xs text-dash-alert-text">
                Email unavailable
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="dash-btn-secondary dash-btn-secondary-sm"
            >
              Log out
            </button>
          </div>
        </header>
        {logoutError && <ErrorState code="other" message={logoutError} />}
        <main>
          <Dashboard />
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return <AuthProvider><Screen /></AuthProvider>
}
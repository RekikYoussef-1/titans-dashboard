import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import './login.css'
import LoginPreview, { Logo } from './LoginPreview'

const input = 'mt-1.5 h-11 w-full rounded-[10px] border border-[#e3e6ea] px-3 text-sm focus:outline-2 focus:outline-[#0e6e8c]'

const messages = {
  401: 'Invalid email or password',
  422: 'Please enter a valid email',
  429: 'Too many attempts. Try again in a minute.',
}

export default function LoginForm() {
  const { login } = useAuth()
  const [error, setError] = useState('')
  const [state, setState] = useState('idle')
  const [show, setShow] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setState('busy')
    const { email, password } = Object.fromEntries(new FormData(e.target))
    try {
      await login(email, password, () => {
        setState('leaving')
        return new Promise((done) => setTimeout(done, 400))
      })
    } catch (err) {
      setError(messages[err.response?.status] ?? 'Cannot reach the server. Try again.')
      setState('idle')
    }
  }

  return (
  <main className="login grid min-h-screen lg:grid-cols-[35%_1fr]">
    <LoginPreview />
    <div className="login-grid relative grid place-items-center overflow-hidden p-6">
      <div className="hatch top-0 left-[140px] fade" style={{ '--d': '.8s' }} />
      <div className="hatch top-[140px] right-0 fade" style={{ '--d': '.9s' }} />
      <div className="hatch bottom-0 left-0 fade" style={{ '--d': '1s' }} />
      <div className="card-in relative w-full max-w-[380px]">
        <form onSubmit={submit}
          className={`space-y-3.5 rounded-[18px] border border-[#edf1f4] bg-white p-8 shadow-[0_20px_40px_rgba(15,30,45,.08)] ${state === 'leaving' ? 'leaving' : ''}`}>
          <div className="item mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#0e6e8c] text-white" style={{ '--d': '1.1s' }}><Logo className="h-5 w-5" /></div>
          <h1 className="item text-center text-xl font-semibold" style={{ '--d': '1.18s' }}>Sign in to Titans Media</h1>
          <p className="item text-center text-xs text-[#7a828a]" style={{ '--d': '1.26s' }}>Centralized Meta Ads and Business Manager dashboard.</p>
          <label className="item block text-xs font-medium" style={{ '--d': '1.34s' }}>Email
            <input name="email" type="email" autoComplete="username" placeholder="Enter your email" required className={input} />
          </label>
          <label className="item block text-xs font-medium" style={{ '--d': '1.42s' }}>Password
            <span className="relative block">
              <input name="password" type={show ? 'text' : 'password'} autoComplete="current-password"
                placeholder="Enter your password" required maxLength={72} className={`${input} pr-14`} />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute top-1/2 right-3 mt-0.5 -translate-y-1/2 cursor-pointer text-[#0e6e8c]">
                {show ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={state !== 'idle'}
            onMouseDown={(e) => {
              e.currentTarget.classList.add('pressed')
              setTimeout(() => e.currentTarget.classList.remove('pressed'), 350)
            }}
            className="item h-11 w-full cursor-pointer rounded-full text-sm font-semibold text-white disabled:opacity-60"
            style={{ '--d': '1.5s' }}
          >
            {state === 'idle' ? 'Sign In' : 'Signing in...'}
          </button>
          <p className="item text-center text-xs text-[#7a828a]" style={{ '--d': '1.58s' }}>Need access? Contact your admin.</p>
        </form>
        {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((p) => (
          <span key={p} className={`absolute h-1 w-1 rounded-full bg-slate-300 ${p}`} />
        ))}
      </div>
    </div>
  </main>
)
}
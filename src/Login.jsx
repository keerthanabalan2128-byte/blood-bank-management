import { useState } from 'react'
import { get, put, sha, ADMIN } from './store.js'

export default function Login({ onLogin, onBack }) {
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ name: '', email: get('rememberEmail', ''), pw: '', pw2: '', otp: '' })
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(!!get('rememberEmail', ''))
  const [sent, setSent] = useState(null)
  const [msg, setMsg] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const valid = (e) => /^\S+@\S+\.\S+$/.test(e)
  const accounts = () => get('accounts', [])
  const email = f.email.trim().toLowerCase()

  const login = async () => {
    if (!email || !f.pw) return setMsg('Enter both email and password')
    if (!valid(email)) return setMsg('Enter a valid email')
    if (email === ADMIN && f.pw === 'admin123') return onLogin({ name: 'Miracle', email, role: 'admin' })
    const a = accounts().find((x) => x.email === email)
    if (!a) return setMsg('No account found. Please register')
    if (a.hash !== (await sha(f.pw + email))) return setMsg('Invalid password')
    put('rememberEmail', remember ? email : '')
    onLogin({ name: a.name, email, role: 'user' })
  }
  const register = async () => {
    if (!f.name.trim() || !email || !f.pw) return setMsg('Fill all fields')
    if (!valid(email)) return setMsg('Enter a valid email')
    if (f.pw.length < 6) return setMsg('Password must be at least 6 characters')
    if (f.pw !== f.pw2) return setMsg('Passwords do not match')
    if (email === ADMIN || accounts().some((x) => x.email === email)) return setMsg('Email already registered')
    put('accounts', [...accounts(), { name: f.name.trim(), email, hash: await sha(f.pw + email) }])
    onLogin({ name: f.name.trim(), email, role: 'user' })
  }
  const sendOtp = () => {
    if (!accounts().some((x) => x.email === email)) return setMsg('No account found for this email')
    const o = String(Math.floor(100000 + Math.random() * 900000))
    setSent({ o, t: Date.now() }); setMsg('Demo OTP (valid 5 minutes): ' + o)
  }
  const reset = async () => {
    if (!sent || Date.now() - sent.t > 3e5) return setMsg('OTP expired. Send a new one')
    if (f.otp !== sent.o) return setMsg('Wrong OTP')
    if (f.pw.length < 6) return setMsg('Password must be at least 6 characters')
    put('accounts', accounts().map((x) => (x.email === email ? { ...x, hash: '' } : x)))
    const h = await sha(f.pw + email)
    put('accounts', accounts().map((x) => (x.email === email ? { ...x, hash: h } : x)))
    setSent(null); setMode('login'); setF({ ...f, pw: '', otp: '' }); setMsg('Password changed. Please login')
  }
  const go = (m) => { setMode(m); setMsg('') }

  return (
    <div className="loginwrap">
      <div className="box">
        <a className="back" onClick={onBack}>← Back to Home</a>
        <h2>{mode === 'login' ? 'Login' : mode === 'register' ? 'Register' : 'Forgot Password'}</h2>
        {msg && <div className="popup">{msg}</div>}
        {mode === 'register' && <input placeholder="Full name" value={f.name} onChange={set('name')} />}
        <input placeholder="Email" value={f.email} onChange={set('email')} />
        {(mode !== 'forgot' || sent) && (
          <div className="pw">
            <input type={show ? 'text' : 'password'} placeholder={mode === 'forgot' ? 'New password' : 'Password'} value={f.pw} onChange={set('pw')} />
            <button type="button" className="eye" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
          </div>
        )}
        {mode === 'register' && <input type="password" placeholder="Confirm password" value={f.pw2} onChange={set('pw2')} />}
        {mode === 'forgot' && sent && <input placeholder="6-digit OTP" value={f.otp} onChange={set('otp')} />}
        {mode === 'login' && (
          <div className="row">
            <label><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> Remember me</label>
            <a onClick={() => go('forgot')}>Forgot Password?</a>
          </div>
        )}
        {mode === 'login' && <button className="btn full" onClick={login}>Login</button>}
        {mode === 'register' && <button className="btn full" onClick={register}>Create account</button>}
        {mode === 'forgot' && (sent ? <button className="btn full" onClick={reset}>Reset password</button> : <button className="btn full" onClick={sendOtp}>Send OTP</button>)}
        <p className="sw">
          {mode === 'login' ? <>No account? <a onClick={() => go('register')}>Register Here</a></> : <>Back to <a onClick={() => go('login')}>Login</a></>}
        </p>
      </div>
    </div>
  )
}

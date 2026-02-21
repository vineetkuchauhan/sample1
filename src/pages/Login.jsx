import { useState } from 'react'
import { saveUser } from '../utils/storage.js'

// Simple demo auth — credentials stored in localStorage (no server needed)
const DEMO_USERS = [
  { username: 'demo', password: 'demo123', name: 'Demo User' },
]

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login')   // 'login' | 'register'
  const [form, setForm] = useState({ username: '', password: '', name: '' })
  const [error, setError] = useState('')

  function set(field, val) { setForm(f => ({ ...f, [field]: val })) }

  function handleLogin(e) {
    e.preventDefault()
    setError('')
    const users = getStoredUsers()
    const match = users.find(
      u => u.username === form.username.trim() && u.password === form.password
    )
    if (!match) { setError('Invalid username or password.'); return }
    const user = { username: match.username, name: match.name }
    saveUser(user)
    onLogin(user)
  }

  function handleRegister(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) { setError('Name is required.'); return }
    if (form.username.trim().length < 3) { setError('Username must be at least 3 characters.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    const users = getStoredUsers()
    if (users.find(u => u.username === form.username.trim())) {
      setError('Username already taken.'); return
    }
    users.push({ username: form.username.trim(), password: form.password, name: form.name.trim() })
    localStorage.setItem('et_users', JSON.stringify(users))
    const user = { username: form.username.trim(), name: form.name.trim() }
    saveUser(user)
    onLogin(user)
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <h1>💰 Expense Tracker</h1>
        <p>{mode === 'login' ? 'Sign in to your account' : 'Create a new account'}</p>

        <form onSubmit={mode === 'login' ? handleLogin : handleRegister}>
          {mode === 'register' && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                required
              />
            </div>
          )}
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="username"
              value={form.username}
              onChange={e => set('username', e.target.value)}
              required
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {error && <div className="error-msg">{error}</div>}

          <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
          {mode === 'login' ? (
            <>Don&apos;t have an account?{' '}
              <button className="btn btn-ghost btn-sm" onClick={() => { setMode('register'); setError('') }}>Register</button>
            </>
          ) : (
            <>Already have an account?{' '}
              <button className="btn btn-ghost btn-sm" onClick={() => { setMode('login'); setError('') }}>Sign In</button>
            </>
          )}
        </div>

        <div style={{ marginTop: '1.25rem', padding: '0.75rem', background: '#f1f5f9', borderRadius: '8px', fontSize: '0.78rem', color: 'var(--muted)' }}>
          <strong>Demo credentials:</strong> username: <code>demo</code> / password: <code>demo123</code>
        </div>
      </div>
    </div>
  )
}

function getStoredUsers() {
  const raw = localStorage.getItem('et_users')
  const stored = raw ? JSON.parse(raw) : []
  // Merge with built-in demo users
  const merged = [...DEMO_USERS]
  stored.forEach(u => {
    if (!merged.find(m => m.username === u.username)) merged.push(u)
  })
  return merged
}

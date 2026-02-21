import { useState, useEffect } from 'react'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { getUser } from './utils/storage.js'

export default function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const saved = getUser()
    if (saved) setUser(saved)
  }, [])

  if (!user) return <Login onLogin={setUser} />
  return <Dashboard user={user} onLogout={() => setUser(null)} />
}

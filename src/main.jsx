import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Home from './Home.jsx'
import Login from './Login.jsx'
import Dashboard from './Dashboard.jsx'
import UserDashboard from './UserDashboard.jsx'
import { get, put } from './store.js'
import './index.css'

function App() {
  const [user, setUser] = useState(() => (get('loggedIn', false) ? get('currentUser', null) : null))
  const [showLogin, setShowLogin] = useState(false)
  const onLogin = (u) => { put('currentUser', u); put('loggedIn', true); setUser(u) }
  const onLogout = () => { put('loggedIn', false); setUser(null); setShowLogin(false) }
  if (!user) return showLogin ? <Login onLogin={onLogin} onBack={() => setShowLogin(false)} /> : <Home onLogin={() => setShowLogin(true)} />
  return user.role === 'admin' ? <Dashboard user={user} onLogout={onLogout} /> : <UserDashboard user={user} onLogout={onLogout} />
}
createRoot(document.getElementById('root')).render(<App />)

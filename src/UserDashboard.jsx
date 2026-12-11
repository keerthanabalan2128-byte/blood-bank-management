import { useState } from 'react'
import { BG, useLocal, checkEligibility, today } from './store.js'

export default function UserDashboard({ user, onLogout }) {
  const [tab, setTab] = useState('dash')
  const [ud, setUd] = useLocal('ud:' + user.email, { profile: { name: user.name }, donations: [], joined: [], activity: [], read: [] })
  const [reqs, setReqs] = useLocal('requests', [])
  const [camps] = useLocal('camps', [])
  const [msg, setMsg] = useState('')
  const [p, setP] = useState({ bg: '', phone: '', city: '', age: '', weight: '', ...ud.profile })
  const [don, setDon] = useState({ date: today(), place: '' })
  const [r, setR] = useState({ patient: '', hospital: '', bg: 'A+', units: 1, urgency: 'Normal' })

  const log = (t) => ({ ...ud, activity: [{ t, at: new Date().toLocaleString() }, ...ud.activity].slice(0, 30) })
  const mine = reqs.filter((x) => x.by === user.email)
  const elig = checkEligibility({ age: +ud.profile.age, weight: +ud.profile.weight, bg: ud.profile.bg }, ud.donations)

  const notes = [
    ...camps.filter((c) => { const days = (new Date(c.date) - new Date(today())) / 864e5; return days >= 0 && days <= 14 }).map((c) => ({ id: 'c' + c.id, t: `Camp "${c.name}" starts on ${c.date}` })),
    ...mine.filter((x) => x.status !== 'Pending').map((x) => ({ id: 'r' + x.id + x.status, t: `Your request for ${x.bg} was ${x.status.toLowerCase()}` })),
    ...(elig.s === 'yes' ? [{ id: 'elig', t: 'You are eligible to donate blood' }] : []),
  ]
  const unread = notes.filter((n) => !ud.read.includes(n.id)).length

  const saveProfile = () => {
    if (p.phone && !/^\d{10}$/.test(p.phone)) return setMsg('Enter a 10-digit phone number')
    if (p.age && !(+p.age >= 1 && +p.age <= 120)) return setMsg('Enter a valid age')
    setUd({ ...log('Profile updated'), profile: { ...p, name: p.name || user.name } }); setMsg('Profile saved')
  }
  const addDon = () => {
    if (!don.date) return setMsg('Pick a date')
    setUd({ ...log('Donation recorded'), donations: [...ud.donations, { id: Date.now(), ...don }] }); setDon({ date: today(), place: '' })
  }
  const sendReq = () => {
    if (!r.patient.trim() || !r.hospital.trim()) return setMsg('Enter patient and hospital')
    setReqs([...reqs, { id: Date.now(), ...r, units: +r.units || 1, status: 'Pending', date: today(), by: user.email }])
    setUd(log('Blood request sent')); setR({ ...r, patient: '', hospital: '' }); setMsg('Request sent')
  }
  const toggleCamp = (c) => {
    const on = ud.joined.includes(c.id)
    setUd({ ...log(on ? `Left camp ${c.name}` : `Joined camp ${c.name}`), joined: on ? ud.joined.filter((x) => x !== c.id) : [...ud.joined, c.id] })
  }
  const tabs = [['dash', 'Dashboard'], ['profile', 'My Profile'], ['don', 'My Donations'], ['req', 'Blood Requests'], ['camps', 'Camp Events'], ['note', 'Notifications'], ['set', 'Settings']]
  const CampList = () => (
    <div className="panel">{camps.length === 0 && <p>No camps yet.</p>}
      {camps.map((c) => <div key={c.id} className="item"><span><b>{c.name}</b> · {c.place} · {c.date} · {c.date >= today() ? 'Upcoming' : 'Completed'}</span>
        {c.date >= today() && <button className="sm" onClick={() => toggleCamp(c)}>{ud.joined.includes(c.id) ? 'Leave' : 'Join'}</button>}</div>)}</div>
  )
  const inp = (k, ph, type = 'text') => <input type={type} placeholder={ph} value={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.value })} />

  return (
    <div className="app">
      <aside className="side">
        <div className="avatar">{user.name[0].toUpperCase()}</div>
        <div className="uname">{ud.profile.name || user.name}</div>
        {tabs.map(([k, n]) => <a key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg('') }}>{n}{k === 'note' && unread > 0 ? ` (${unread})` : ''}</a>)}
        <a onClick={onLogout}>Logout</a>
      </aside>
      <main className="main">
        <div className="top">🔔 {unread}</div>
        {msg && <div className="popup" onClick={() => setMsg('')}>{msg}</div>}

        {tab === 'dash' && <>
          <div className="banner"><h2>Welcome back, {ud.profile.name || user.name}!</h2><p>Together we can save lives.</p></div>
          <div className="grid2">
            <div className="panel"><h3>Your Profile</h3><p>Name: {ud.profile.name}<br />Email: {user.email}<br />Blood Group: {ud.profile.bg || 'Not set'}<br />Phone: {ud.profile.phone || 'Not set'}<br />Location: {ud.profile.city || 'Not set'}</p></div>
            <div className="panel"><h3>Donation Eligibility</h3><b>{elig.m}</b>{elig.why.map((w) => <p key={w}>{w}</p>)}{elig.next && <p>Next donation: {elig.next}</p>}
              <small>The doctor at the camp makes the final decision.</small></div>
            <div className="panel"><h3>Access Summary</h3><p>Donations: {ud.donations.length}<br />Requests: {mine.length}<br />Camps joined: {ud.joined.length}</p></div>
            <div className="panel"><h3>Recent Activity</h3>{ud.activity.length === 0 && <p>Nothing yet.</p>}{ud.activity.slice(0, 5).map((a, i) => <p key={i}>{a.t} <small>{a.at}</small></p>)}</div>
          </div>
          <h3>Upcoming Events</h3><CampList />
        </>}

        {tab === 'profile' && <div className="panel"><h3>My Profile</h3><div className="form">
          {inp('name', 'Full name')}
          <select value={p.bg} onChange={(e) => setP({ ...p, bg: e.target.value })}><option value="">Blood group</option>{BG.map((b) => <option key={b}>{b}</option>)}</select>
          {inp('phone', 'Phone')}{inp('city', 'City')}{inp('age', 'Age', 'number')}{inp('weight', 'Weight (kg)', 'number')}
          <button className="btn" onClick={saveProfile}>Save profile</button></div>
          <small>Age, weight and last donation date are used to check if you can donate.</small></div>}

        {tab === 'don' && <>
          <div className="panel"><h3>Record a donation</h3><div className="form">
            <input type="date" max={today()} value={don.date} onChange={(e) => setDon({ ...don, date: e.target.value })} />
            <input placeholder="Place" value={don.place} onChange={(e) => setDon({ ...don, place: e.target.value })} />
            <button className="btn" onClick={addDon}>Add</button></div></div>
          <div className="panel">{ud.donations.length === 0 && <p>No donations recorded.</p>}
            {ud.donations.map((x) => <div key={x.id} className="item"><span>{x.date} · {x.place || '-'}</span>
              <button className="sm grey" onClick={() => setUd({ ...ud, donations: ud.donations.filter((o) => o.id !== x.id) })}>Delete</button></div>)}</div>
        </>}

        {tab === 'req' && <>
          <div className="panel"><h3>Send a blood request</h3><div className="form">
            <input placeholder="Patient" value={r.patient} onChange={(e) => setR({ ...r, patient: e.target.value })} />
            <input placeholder="Hospital" value={r.hospital} onChange={(e) => setR({ ...r, hospital: e.target.value })} />
            <select value={r.bg} onChange={(e) => setR({ ...r, bg: e.target.value })}>{BG.map((b) => <option key={b}>{b}</option>)}</select>
            <input type="number" min="1" value={r.units} onChange={(e) => setR({ ...r, units: e.target.value })} />
            <select value={r.urgency} onChange={(e) => setR({ ...r, urgency: e.target.value })}><option>Normal</option><option>Urgent</option></select>
            <button className="btn" onClick={sendReq}>Send request</button></div></div>
          <div className="panel">{mine.length === 0 && <p>No requests yet.</p>}
            {mine.map((x) => <div key={x.id} className="item"><span>{x.patient} · {x.bg} · {x.units} unit(s) · <b>{x.status}</b></span>
              {x.status === 'Pending' && <button className="sm grey" onClick={() => setReqs(reqs.filter((o) => o.id !== x.id))}>Cancel</button>}</div>)}</div>
        </>}

        {tab === 'camps' && <><CampList /><h3>Camps you joined: {ud.joined.length}</h3></>}

        {tab === 'note' && <div className="panel"><h3>Notifications</h3>{notes.length === 0 && <p>No notifications.</p>}
          {notes.map((n) => <p key={n.id} style={{ fontWeight: ud.read.includes(n.id) ? 400 : 700 }}>{n.t}</p>)}
          <button className="btn" onClick={() => setUd({ ...ud, read: notes.map((n) => n.id) })}>Mark all as read</button></div>}

        {tab === 'set' && <div className="panel"><h3>Settings</h3><div className="form">
          <button className="btn grey" onClick={() => setUd({ ...ud, activity: [] })}>Clear activity</button>
          <button className="btn grey" onClick={() => { if (window.confirm('Delete all your personal data?')) setUd({ profile: { name: user.name }, donations: [], joined: [], activity: [], read: [] }) }}>Delete my data</button></div></div>}
      </main>
    </div>
  )
}

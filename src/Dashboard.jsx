import { useState } from 'react'
import { BG, useLocal, today } from './store.js'

export default function Dashboard({ user, onLogout }) {
  const [tab, setTab] = useState('dash')
  const [donors, setDonors] = useLocal('donors', [])
  const [reqs, setReqs] = useLocal('requests', [])
  const [camps, setCamps] = useLocal('camps', [])
  const [st, setSt] = useLocal('settings', { name: user.name, low: 5 })
  const [msg, setMsg] = useState('')
  const [d, setD] = useState({ name: '', age: '', bg: 'A+', phone: '', city: '', units: 1 })
  const [q, setQ] = useState('')
  const [fg, setFg] = useState('')
  const [r, setR] = useState({ patient: '', hospital: '', bg: 'A+', units: 1, urgency: 'Normal' })
  const [c, setC] = useState({ name: '', place: '', date: '' })

  const stock = (bg) => donors.filter((x) => x.bg === bg).reduce((s, x) => s + x.units, 0)
  const total = BG.reduce((s, b) => s + stock(b), 0)
  const pending = reqs.filter((x) => x.status === 'Pending').length
  const upcoming = camps.filter((x) => x.date >= today()).length

  const addDonor = () => {
    const age = +d.age
    if (!d.name.trim()) return setMsg('Enter donor name')
    if (!(age >= 18 && age <= 65)) return setMsg('Age must be between 18 and 65')
    if (!/^\d{10}$/.test(d.phone)) return setMsg('Enter a 10-digit phone number')
    setDonors([...donors, { id: Date.now(), ...d, name: d.name.trim(), age, units: +d.units || 1 }])
    setD({ ...d, name: '', age: '', phone: '', city: '' }); setMsg('Donor added')
  }
  const bump = (id, n) => setDonors(donors.map((x) => (x.id === id ? { ...x, units: Math.max(0, x.units + n) } : x)))
  const del = (id) => window.confirm('Delete this donor?') && setDonors(donors.filter((x) => x.id !== id))
  const addReq = () => {
    if (!r.patient.trim() || !r.hospital.trim()) return setMsg('Enter patient and hospital')
    setReqs([...reqs, { id: Date.now(), ...r, units: +r.units || 1, status: 'Pending', date: today(), by: user.email }])
    setR({ ...r, patient: '', hospital: '' }); setMsg('Request added')
  }
  const approve = (x) => {
    if (stock(x.bg) < x.units) return setMsg(`Only ${stock(x.bg)} unit(s) of ${x.bg} available`)
    let need = x.units
    setDonors(donors.map((o) => {
      if (o.bg !== x.bg || !need) return o
      const t = Math.min(o.units, need); need -= t
      return { ...o, units: o.units - t }
    }))
    setReqs(reqs.map((o) => (o.id === x.id ? { ...o, status: 'Approved' } : o))); setMsg('Request approved')
  }
  const addCamp = () => {
    if (!c.name.trim() || !c.place.trim() || !c.date) return setMsg('Fill name, place and date')
    setCamps([...camps, { id: Date.now(), ...c }]); setC({ name: '', place: '', date: '' }); setMsg('Camp added')
  }
  const csv = () => {
    const rows = [['Name', 'Age', 'Group', 'Phone', 'City', 'Units'], ...donors.map((x) => [x.name, x.age, x.bg, x.phone, x.city, x.units])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.map((x) => x.join(',')).join('\n')], { type: 'text/csv' }))
    a.download = 'donors.csv'; a.click()
  }
  const shown = donors.filter((x) => (!fg || x.bg === fg) && (x.name + x.phone).toLowerCase().includes(q.toLowerCase()))
  const tabs = [['dash', 'Dashboard'], ['donors', 'Donor Management'], ['inv', 'Blood Inventory'], ['req', 'Request Blood'], ['camps', 'Camp Management'], ['rep', 'Reports'], ['set', 'Settings']]
  const max = Math.max(1, ...BG.map(stock))

  return (
    <div className="app">
      <aside className="side">
        <div className="logo">Blood Bank</div>
        {tabs.map(([k, n]) => <a key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setMsg('') }}>{n}</a>)}
        <a onClick={onLogout}>Logout</a>
      </aside>
      <main className="main">
        <div className="top">{st.name}</div>
        {msg && <div className="popup" onClick={() => setMsg('')}>{msg}</div>}

        {tab === 'dash' && <>
          <div className="banner"><h2>Welcome Back, {st.name}!</h2><p>Together for a healthier tomorrow.</p></div>
          <div className="grid3">
            {[['donors', 'Donor Management', `${donors.length} donors`], ['inv', 'Blood Inventory', `${total} units`], ['req', 'Request Blood', `${pending} pending`],
              ['camps', 'Camp Management', `${upcoming} upcoming`], ['rep', 'Reports & Analytics', 'View charts'], ['set', 'Profile Settings', 'Your profile']]
              .map(([k, t, s]) => <div key={k} className="card click" onClick={() => setTab(k)}><b>{t}</b><span>{s}</span></div>)}
          </div>
        </>}

        {tab === 'donors' && <>
          <div className="panel"><h3>Add donor</h3>
            <div className="form">
              <input placeholder="Full name" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
              <input placeholder="Age" type="number" value={d.age} onChange={(e) => setD({ ...d, age: e.target.value })} />
              <select value={d.bg} onChange={(e) => setD({ ...d, bg: e.target.value })}>{BG.map((b) => <option key={b}>{b}</option>)}</select>
              <input placeholder="Phone" value={d.phone} onChange={(e) => setD({ ...d, phone: e.target.value })} />
              <input placeholder="City" value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} />
              <input placeholder="Units" type="number" min="1" value={d.units} onChange={(e) => setD({ ...d, units: e.target.value })} />
              <button className="btn" onClick={addDonor}>Add donor</button>
            </div></div>
          <div className="panel"><h3>All donors ({donors.length})</h3>
            <div className="form">
              <select value={fg} onChange={(e) => setFg(e.target.value)}><option value="">All groups</option>{BG.map((b) => <option key={b}>{b}</option>)}</select>
              <input placeholder="Search name or phone" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="scroll"><table><thead><tr><th>Name</th><th>Age</th><th>Group</th><th>Phone</th><th>City</th><th>Units</th><th></th></tr></thead>
              <tbody>{shown.map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.age}</td><td>{x.bg}</td><td>{x.phone}</td><td>{x.city}</td>
                <td><button className="sm" onClick={() => bump(x.id, -1)}>-</button> {x.units} <button className="sm" onClick={() => bump(x.id, 1)}>+</button></td>
                <td><button className="sm grey" onClick={() => del(x.id)}>Delete</button></td></tr>)}</tbody></table></div>
          </div>
        </>}

        {tab === 'inv' && <div className="grid4">{BG.map((b) => {
          const s = stock(b)
          return <div key={b} className="card"><b>{b}</b><span>{s} units</span>
            <div className="bar"><i style={{ width: (s / max) * 100 + '%' }} /></div>
            <small>{s === 0 ? 'Out of stock' : s <= st.low ? 'Low stock' : 'Available'}</small></div>
        })}</div>}

        {tab === 'req' && <>
          <div className="panel"><h3>Request blood</h3><div className="form">
            <input placeholder="Patient" value={r.patient} onChange={(e) => setR({ ...r, patient: e.target.value })} />
            <input placeholder="Hospital" value={r.hospital} onChange={(e) => setR({ ...r, hospital: e.target.value })} />
            <select value={r.bg} onChange={(e) => setR({ ...r, bg: e.target.value })}>{BG.map((b) => <option key={b}>{b}</option>)}</select>
            <input type="number" min="1" value={r.units} onChange={(e) => setR({ ...r, units: e.target.value })} />
            <select value={r.urgency} onChange={(e) => setR({ ...r, urgency: e.target.value })}><option>Normal</option><option>Urgent</option></select>
            <button className="btn" onClick={addReq}>Add request</button></div></div>
          <div className="panel scroll"><table><thead><tr><th>Patient</th><th>Hospital</th><th>Group</th><th>Units</th><th>Urgency</th><th>Status</th><th></th></tr></thead>
            <tbody>{reqs.map((x) => <tr key={x.id}><td>{x.patient}</td><td>{x.hospital}</td><td>{x.bg}</td><td>{x.units}</td><td>{x.urgency}</td><td>{x.status}</td>
              <td>{x.status === 'Pending' && <><button className="sm" onClick={() => approve(x)}>Approve</button> <button className="sm grey" onClick={() => setReqs(reqs.map((o) => (o.id === x.id ? { ...o, status: 'Rejected' } : o)))}>Reject</button> </>}
                <button className="sm grey" onClick={() => setReqs(reqs.filter((o) => o.id !== x.id))}>Delete</button></td></tr>)}</tbody></table></div>
        </>}

        {tab === 'camps' && <>
          <div className="panel"><h3>Add camp</h3><div className="form">
            <input placeholder="Camp name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
            <input placeholder="Place" value={c.place} onChange={(e) => setC({ ...c, place: e.target.value })} />
            <input type="date" value={c.date} onChange={(e) => setC({ ...c, date: e.target.value })} />
            <button className="btn" onClick={addCamp}>Add camp</button></div></div>
          <div className="panel scroll"><table><thead><tr><th>Name</th><th>Place</th><th>Date</th><th>Status</th><th></th></tr></thead>
            <tbody>{camps.map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.place}</td><td>{x.date}</td><td>{x.date >= today() ? 'Upcoming' : 'Completed'}</td>
              <td><button className="sm grey" onClick={() => setCamps(camps.filter((o) => o.id !== x.id))}>Delete</button></td></tr>)}</tbody></table></div>
        </>}

        {tab === 'rep' && <div className="panel"><h3>Reports</h3>
          <p>Donors: {donors.length} · Units: {total} · Requests: {reqs.length} · Camps: {camps.length}</p>
          {BG.map((b) => <div key={b} className="chartrow"><span>{b}</span><div className="bar"><i style={{ width: (stock(b) / max) * 100 + '%' }} /></div><span>{stock(b)}</span></div>)}
          <button className="btn" onClick={csv}>Download donors (CSV)</button></div>}

        {tab === 'set' && <div className="panel"><h3>Settings</h3><div className="form">
          <label>Display name <input value={st.name} onChange={(e) => setSt({ ...st, name: e.target.value })} /></label>
          <label>Low-stock limit <input type="number" min="0" value={st.low} onChange={(e) => setSt({ ...st, low: +e.target.value })} /></label>
          <button className="btn grey" onClick={() => { if (window.confirm('Delete all saved data?')) { setDonors([]); setReqs([]); setCamps([]) } }}>Delete all data</button></div></div>}
      </main>
    </div>
  )
}

import { useState, useEffect } from 'react'
export const BG = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
export const ADMIN = 'admin@bloodbank.com'
export const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
export const put = (k, v) => localStorage.setItem(k, JSON.stringify(v))
export function useLocal(k, d) {
  const [v, s] = useState(() => get(k, d))
  useEffect(() => put(k, v), [k, v])
  return [v, s]
}
export const sha = async (t) => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
}
export const today = () => new Date().toISOString().slice(0, 10)
export function checkEligibility(p, donations) {
  if (!p.age || !p.weight || !p.bg) return { s: 'incomplete', m: 'Complete your profile', why: ['Add age, weight and blood group in My Profile'] }
  const why = []
  let next = null
  if (p.age < 18 || p.age > 65) why.push('Age must be between 18 and 65')
  if (p.weight < 50) why.push('Weight must be at least 50 kg')
  if (donations.length) {
    const last = Math.max(...donations.map(d => new Date(d.date).getTime()))
    const n = new Date(last + 90 * 864e5)
    if (n > new Date()) { next = n.toDateString(); why.push('Wait 90 days after your last donation') }
  }
  return why.length ? { s: 'no', m: 'Not eligible', why, next } : { s: 'yes', m: 'Eligible to donate', why: [] }
}

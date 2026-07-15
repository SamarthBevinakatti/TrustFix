import React, { useEffect, useState } from 'react'
import api from '../lib/api'
import ServiceCard from '../components/ServiceCard'
import Loader from '../components/Loader'
import { Link, useNavigate } from 'react-router-dom'

export default function Home(){
  const nav = useNavigate()
  const [services, setServices] = useState(null)
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('Bangalore')
  const [searchError, setSearchError] = useState('')

  useEffect(() => {
    async function load(){
      try{
        const { data } = await api.get('/services')
        setServices(data)
      }catch(e){
        setServices([])
      }
    }
    load()
  }, [])

  const localServices = [
    { key: 'plumbing', icon: '🛠️', title: 'Plumbing', desc: 'Leak fixes, installations, and regular maintenance.' },
    { key: 'electrical', icon: '⚡', title: 'Electrical Repair', desc: 'Wiring, fixtures, switches, and safety checks.' },
    { key: 'ac', icon: '❄️', title: 'AC Service & Repair', desc: 'Cleaning, gas refill, and performance tuning.' },
    { key: 'water-tank', icon: '🚰', title: 'Water Tank Cleaning', desc: 'Deep cleaning with before/after verification.' },
    { key: 'cleaning', icon: '🧼', title: 'Home Cleaning', desc: 'Bathroom, kitchen, and full-home cleaning options.' },
    { key: 'appliance', icon: '🔧', title: 'Appliance Repair', desc: 'Quick fixes for common home appliances.' },
  ]

  function scrollTo(id){
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const normalizedQuery = (query || '').trim().toLowerCase()
  const serviceSource = Array.isArray(services) && services.length ? services : localServices
  const filtered = !normalizedQuery
    ? serviceSource
    : serviceSource.filter(s => {
        const title = (s.title || '').toLowerCase()
        const desc = (s.description || s.desc || '').toLowerCase()
        const slug = (s.slug || s.key || '').toLowerCase()
        return title.includes(normalizedQuery) || desc.includes(normalizedQuery) || slug.includes(normalizedQuery)
      })

  function onSearch(){
    setSearchError('')
    if (!normalizedQuery) {
      setSearchError('Type a service name (example: plumber, electrician).')
      return
    }
    if (filtered.length === 1) {
      const s = filtered[0]
      nav(`/book/${s._id || s.slug || s.key}`)
      return
    }
    if (filtered.length === 0) {
      setSearchError('No matching service found. Try “plumbing”, “ac”, or “cleaning”.')
    }
  }

  return (
    <div className="page-enter">
      {/* One-screen landing (laptop viewport) */}
      <div
        style={{
          height: 'calc(100vh - 58px)',
          minHeight: 560,
          background: '#FFFFFF',
          borderBottom: '1px solid var(--border)',
          overflow: 'hidden'
        }}
      >
        <div className="container" style={{ height: '100%', display: 'grid', alignItems: 'center' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1.05fr 0.95fr',
              gap: 28,
              alignItems: 'center'
            }}
          >
            {/* Left */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div className="logo">TrustFix</div>
                <div className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Verified • Transparent • Fast</div>
              </div>

              <div style={{ height: 12 }} />

              <h1 style={{ fontSize: 42, margin: 0, lineHeight: 1.08, letterSpacing: -0.4 }}>
                Book Trusted Home Services Instantly
              </h1>
              <p className="muted" style={{ marginTop: 10, fontSize: 14, lineHeight: 1.55, maxWidth: 520 }}>
                Find verified plumbers, electricians, and more with transparent pricing.
              </p>

              <div style={{ marginTop: 12, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/dashboard" className="btn">Book Service</Link>
                <Link to="/dashboard" className="btn outline">View Services</Link>
              </div>

              <div style={{ height: 14 }} />

              {/* Small services row */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[
                  { icon: '🛠️', label: 'Plumbing' },
                  { icon: '⚡', label: 'Electrical' },
                  { icon: '❄️', label: 'AC' },
                  { icon: '🧼', label: 'Cleaning' },
                ].map(x => (
                  <div
                    key={x.label}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
          padding: '8px 10px',
                      borderRadius: 12,
                      border: '1px solid var(--border)',
                      background: '#FFFFFF'
                    }}
                  >
                    <span aria-hidden>{x.icon}</span>
                    <span style={{ fontWeight: 800, fontSize: 13 }}>{x.label}</span>
                  </div>
                ))}
              </div>

        <div style={{ height: 12 }} />

              {/* Compact search */}
              <div
                className="card"
                style={{
                  padding: 10,
                  boxShadow: 'none',
                  borderColor: 'rgba(229,231,235,1)',
                  background: '#F9FAFB'
                }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: 10, alignItems: 'center' }}>
                  <input
                    className="input"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search service..."
                    style={{ marginTop: 0, background: '#fff' }}
                  />
                  <select
                    className="input"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    style={{ marginTop: 0, background: '#fff' }}
                  >
                    <option value="Bangalore">Bangalore</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Gadag">Gadag</option>
                    <option value="Hubli">Hubli</option>
                    <option value="Bagalkot">Bagalkot</option>
                    <option value="Koppal">Koppal</option>
                    <option value="Indore">Indore</option>
                  </select>
                  <button
                    type="button"
                    className="btn"
                    onClick={onSearch}
                    style={{ border: 'none', height: 40, padding: '0 14px' }}
                  >
                    Search
                  </button>
                </div>
              </div>

              {searchError ? (
                <div className="card" style={{ background: '#FFF7ED', borderColor: 'rgba(245,158,11,0.25)', marginTop: 10, padding: 10 }}>
                  <div style={{ fontWeight: 800, marginBottom: 4 }}>Search</div>
                  <div className="muted" style={{ color: '#9A3412' }}>{searchError}</div>
                </div>
              ) : null}

              {/* Results (kept compact to stay within one screen) */}
              {normalizedQuery ? (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}>
                    <div style={{ fontWeight: 900, fontSize: 13 }}>Results</div>
                    <div className="muted" style={{ fontSize: 12 }}>{filtered.length} found • {location}</div>
                  </div>
                  <div
                    style={{
                      marginTop: 8,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                      gap: 10
                    }}
                  >
                    {filtered.slice(0, 2).map(s => (
                      <div key={s._id || s.slug || s.key} className="card" style={{ padding: 12, boxShadow: 'none', background: '#fff' }}>
                        <div style={{ fontWeight: 900 }}>{s.icon || '🔧'} {s.title}</div>
                        <div className="muted" style={{ fontSize: 12, marginTop: 6, lineHeight: 1.45 }}>
                          {s.description || s.desc}
                        </div>
                        <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <Link to={`/book/${s._id || s.slug || s.key}`} className="btn small">Book</Link>
                          <Link to="/dashboard" className="btn small outline">Open app</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                  {filtered.length > 2 ? (
                    <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>
                      Showing 2 results. Open Dashboard to see all services.
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                Tip: Use AI Recommend for faster matching.
              </div>
            </div>

            {/* Right visual */}
            <div style={{ alignSelf: 'stretch', display: 'grid', alignItems: 'center' }}>
              <div
                className="card"
                style={{
                  boxShadow: 'none',
                  background: '#F9FAFB',
                  borderColor: 'rgba(37,99,235,0.18)',
                  padding: 16,
                  height: '100%',
                  display: 'grid',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                    <div>
                      <div className="kicker">Today’s snapshot</div>
                      <div style={{ fontWeight: 900, fontSize: 18, marginTop: 6 }}>Clean, minimal service dashboard</div>
                    </div>
                    <div style={{ fontWeight: 900, color: '#2563EB' }}>TF</div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="card" style={{ boxShadow: 'none', background: '#fff' }}>
                      <div className="muted" style={{ fontSize: 12 }}>Next booking</div>
                      <div style={{ fontWeight: 900, marginTop: 6 }}>Electrician</div>
                      <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>4:30 PM • Koramangala</div>
                    </div>
                    <div className="card" style={{ boxShadow: 'none', background: '#fff' }}>
                      <div className="muted" style={{ fontSize: 12 }}>Trust signals</div>
                      <div style={{ fontWeight: 900, marginTop: 6 }}>Verified + On time</div>
                      <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Photo proof enabled</div>
                    </div>
                    <div className="card" style={{ boxShadow: 'none', background: '#fff', gridColumn: '1 / -1' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                        <div>
                          <div style={{ fontWeight: 900 }}>AI Verification</div>
                          <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Before/after proof → certificate</div>
                        </div>
                        <div style={{
                          width: 92,
                          height: 36,
                          borderRadius: 999,
                          border: '1px solid rgba(37,99,235,0.25)',
                          background: '#EFF6FF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 900,
                          color: '#1D4ED8'
                        }}>92/100</div>
                      </div>
                    </div>
                  </div>

                  <div className="muted" style={{ fontSize: 12 }}>
                    Minimal visual mock (no heavy illustration) to keep it clean and premium.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

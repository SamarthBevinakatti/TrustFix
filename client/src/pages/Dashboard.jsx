import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { getUser, logout, setAuth } from '../lib/auth'
import Loader from '../components/Loader'
import StatusBadge from '../components/StatusBadge'

export default function Dashboard(){
  const nav = useNavigate()
  const [user, setUser] = useState(getUser())
  const [services, setServices] = useState(null)
  const [bookings, setBookings] = useState(null)
  const [openJobs, setOpenJobs] = useState(null)
  const [notifications, setNotifications] = useState(null)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    if(!user){ nav('/login'); return }
    async function load(){
      setLoadError('')

      // If localStorage user is stale (common during dev), refresh it from server.
      // We don't have a dedicated /me endpoint, so we decode it via bookings request + auth user.
      // Best-effort: if server returns 401/403, logout.

      const s = await api.get('/services')
      setServices(s.data)
      const b = await api.get('/bookings')
      setBookings(b.data)

      // If the token user role differs from stored role, server will still enforce it.
      // We treat "worker" as: stored role OR ability to access worker-only endpoint.
      let isWorker = user?.role === 'worker'
      if (!isWorker) {
        try {
          await api.get('/bookings/open/jobs')
          isWorker = true
          // Update stored user role so the UI shows provider dashboard next refresh
          const token = localStorage.getItem('token')
          if (token) {
            const updated = { ...user, role: 'worker' }
            setAuth(token, updated)
            setUser(updated)
          }
        } catch (e) {
          // ignore; user is likely not a worker
        }
      }

      if (isWorker) {
  const j = await api.get('/bookings/open/jobs')
  setOpenJobs(j.data)
      } else {
        setOpenJobs([])
      }

      const n = await api.get('/notifications?limit=20')
      setNotifications(n.data)
    }
    load().catch((e) => {
      const msg = e?.response?.data?.message || e?.message || 'Failed to load dashboard'
      setLoadError(msg)
      if (e?.response?.status === 401) {
        logout();
        nav('/login')
        return
      }
      setServices([]); setBookings([]); setOpenJobs([]); setNotifications([])
    })
  }, [])

  if(!user) return null
  return (
    <div className="container page-enter page">
      <div className="dash-shell">
        <aside className="sidebar">
          <div className="card">
            <div style={{ fontWeight: 900 }}>{user.name}</div>
            <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>{user.role === 'worker' ? 'Service Provider' : 'Customer'}</div>
            <div style={{ height: 12 }} />
            <div className="side-nav" style={{ display: 'grid', gap: 6 }}>
              <Link to="/dashboard" className="active">📊 Dashboard</Link>
              <Link to="/bookings">🧾 Bookings</Link>
              <Link to="/recommend">🤖 AI Recommend</Link>
              <Link to="/profile">👤 Profile</Link>
            </div>
            <div style={{ height: 12 }} />
            <button className="btn small outline" style={{ cursor: 'pointer', width: '100%' }} onClick={() => { logout(); nav('/'); }}>Logout</button>
          </div>
        </aside>

        <main className="content">
          <div className="card">
            <div className="toolbar">
              <div>
                <div className="kicker">Overview</div>
                <h2 style={{ marginTop: 8, marginBottom: 6 }}>Dashboard</h2>
                <p className="muted" style={{ margin: 0 }}>{user.role === 'worker' ? 'Accept jobs and upload before/after images.' : 'Book a service and track progress.'}</p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/bookings" className="btn small outline">View bookings</Link>
                <Link to="/recommend" className="btn small">AI recommend</Link>
              </div>
            </div>

            {loadError ? (
              <div className="card" style={{ background: '#FFF7ED', borderColor: 'rgba(245,158,11,0.25)', marginTop: 12 }}>
                {loadError}
              </div>
            ) : null}
          </div>

          <div style={{height:16}} />

          {user.role === 'user' ? (
            <div className="card">
              <h3 style={{marginTop:0}}>Book a service</h3>
              {!services ? <Loader/> : (
                <div className="grid">
                  {services.map(s => (
                    <div key={s._id} className={s.slug==='water-tank-cleaning' ? 'highlight' : ''}>
                      <div className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.04)'}}>
                        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                          <div>
                            <div style={{fontWeight:700}}>{s.icon} {s.title}</div>
                            <div className="muted" style={{fontSize:13}}>₹{s.priceMin} - ₹{s.priceMax}</div>
                          </div>
                          <Link to={`/book/${s._id}`} className="btn small">Book</Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="card">
                <h3 style={{marginTop:0}}>Open jobs</h3>
                <div className="muted">Accept new requests from customers.</div>
                {!openJobs ? <Loader/> : openJobs.length === 0 ? (
                  <div className="muted" style={{marginTop:8}}>No open jobs right now.</div>
                ) : (
                  <div style={{display:'grid', gap:12, marginTop:10}}>
                    {openJobs.map(b => (
                      <div key={b._id} className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.04)'}}>
                        <div style={{display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
                          <div>
                            <div style={{fontWeight:700}}>{b.service?.title}</div>
                            <div className="muted" style={{fontSize:13}}>Customer: {b.user?.name || '-'}</div>
                            <div className="muted" style={{fontSize:13}}>Address: {b.address || '-'}</div>
                          </div>
                          <button className="btn small" style={{border:'none', cursor:'pointer'}} onClick={async() => {
                            await api.post(`/bookings/${b._id}/accept`)
                            const b1 = await api.get('/bookings')
                            setBookings(b1.data)
                            const j1 = await api.get('/bookings/open/jobs')
                            setOpenJobs(j1.data)
                          }}>Accept Job</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{height:16}} />

              <div className="card">
                <h3 style={{marginTop:0}}>My jobs</h3>
                {!bookings ? <Loader/> : bookings.length === 0 ? (
                  <div className="muted">No assigned jobs yet.</div>
                ) : (
                  <div style={{display:'grid', gap:12}}>
                    {bookings.map(b => (
                      <div key={b._id} className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.04)'}}>
                        <div style={{display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
                          <div>
                            <div style={{fontWeight:700}}>{b.service?.title}</div>
                            <div style={{marginTop:6}}>
                              <StatusBadge status={b.status} />
                            </div>
                          </div>
                          <div style={{display:'flex', gap:8}}>
                            <Link to={`/complete/${b._id}`} className="btn small">Upload & Complete</Link>
                            <Link to={`/result/${b._id}`} className="btn small outline">Result</Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          <div style={{height:16}} />
          <div className="card">
            <h3 style={{marginTop:0}}>Notifications</h3>
            <div className="muted">Booking updates and verification results.</div>

            {!notifications ? (
              <div style={{marginTop:10}}><Loader/></div>
            ) : notifications.length === 0 ? (
              <div className="muted" style={{marginTop:10}}>No notifications yet.</div>
            ) : (
              <>
                <div style={{display:'flex', justifyContent:'space-between', gap:10, flexWrap:'wrap', alignItems:'center', marginTop:10}}>
                  <div className="muted" style={{fontSize:13}}>
                    Unread: {notifications.filter(n => !n.readAt).length}
                  </div>
                  <button
                    className="btn small outline"
                    style={{cursor:'pointer'}}
                    onClick={async () => {
                      await api.post('/notifications/read/all')
                      const n1 = await api.get('/notifications?limit=20')
                      setNotifications(n1.data)
                    }}
                  >
                    Mark all read
                  </button>
                </div>

                <div style={{display:'grid', gap:10, marginTop:10}}>
                  {notifications.map(n => (
                    <div
                      key={n._id}
                      className="card"
                      style={{
                        boxShadow:'none',
                        border:'1px solid rgba(0,0,0,0.04)',
                        background: n.readAt ? 'white' : 'rgba(255, 193, 7, 0.12)',
                      }}
                    >
                      <div style={{display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
                        <div>
                          <div style={{fontWeight:700}}>{n.title}</div>
                          <div className="muted" style={{fontSize:13, marginTop:4}}>{n.message}</div>
                          {n.booking?._id ? (
                            <div style={{marginTop:8, display:'flex', gap:8, flexWrap:'wrap'}}>
                              <Link to={`/result/${n.booking._id}`} className="btn small outline">Open result</Link>
                              <Link to={`/complete/${n.booking._id}`} className="btn small outline">Open job</Link>
                            </div>
                          ) : null}
                        </div>
                        {!n.readAt ? (
                          <button
                            className="btn small"
                            style={{cursor:'pointer', border:'none'}}
                            onClick={async () => {
                              await api.post(`/notifications/${n._id}/read`)
                              setNotifications(prev => prev.map(x => x._id === n._id ? { ...x, readAt: new Date().toISOString() } : x))
                            }}
                          >
                            Mark read
                          </button>
                        ) : (
                          <div className="muted" style={{fontSize:12}}>Read</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

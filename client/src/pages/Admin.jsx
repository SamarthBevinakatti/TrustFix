import React, { useEffect, useState } from 'react'
import api from '../lib/api'
import { getUser } from '../lib/auth'
import Loader from '../components/Loader'

export default function Admin(){
  const user = getUser()
  const [analytics, setAnalytics] = useState(null)
  const [providers, setProviders] = useState(null)
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load(){
      setError('')
      const a = await api.get('/admin/analytics')
      setAnalytics(a.data)
      const p = await api.get('/admin/users?role=worker')
      setProviders(p.data)
      const u = await api.get('/admin/users?role=user')
      setUsers(u.data)
    }
    load().catch((e) => setError(e?.response?.data?.message || 'Failed to load admin dashboard'))
  }, [])

  if (!user) return <div className="container" style={{paddingTop:24}}><div className="card">Please login.</div></div>
  if (user.role !== 'admin') return <div className="container" style={{paddingTop:24}}><div className="card">Forbidden (admin only).</div></div>

  return (
    <div className="container" style={{paddingTop:24, paddingBottom:48}}>
      <div className="card">
        <h2 style={{marginTop:0}}>Admin Dashboard</h2>
        <div className="muted">Manage users, approve providers, view analytics.</div>
        {error ? <div className="card" style={{background:'#fff8e1', marginTop:12}}>{error}</div> : null}
      </div>

      <div style={{height:16}} />

      <div className="grid">
        <div className="card">
          <div className="muted" style={{fontSize:13}}>Total users</div>
          <div style={{fontSize:28, fontWeight:800}}>{analytics ? analytics.totalUsers : <Loader/>}</div>
        </div>
        <div className="card">
          <div className="muted" style={{fontSize:13}}>Total providers</div>
          <div style={{fontSize:28, fontWeight:800}}>{analytics ? analytics.totalProviders : <Loader/>}</div>
        </div>
        <div className="card">
          <div className="muted" style={{fontSize:13}}>Approved providers</div>
          <div style={{fontSize:28, fontWeight:800}}>{analytics ? analytics.approvedProviders : <Loader/>}</div>
        </div>
        <div className="card">
          <div className="muted" style={{fontSize:13}}>Bookings</div>
          <div style={{fontSize:28, fontWeight:800}}>{analytics ? analytics.totalBookings : <Loader/>}</div>
        </div>
      </div>

      <div style={{height:16}} />

      <div className="card">
        <h3 style={{marginTop:0}}>Providers</h3>
        {!providers ? <Loader/> : providers.length === 0 ? (
          <div className="muted">No providers yet.</div>
        ) : (
          <div style={{display:'grid', gap:10}}>
            {providers.map(p => (
              <div key={p._id} className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.04)'}}>
                <div style={{display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
                  <div>
                    <div style={{fontWeight:800}}>{p.name}</div>
                    <div className="muted" style={{fontSize:13}}>{p.email}</div>
                    <div style={{marginTop:6}}>
                      <span className="status-badge" style={{
                        background: p.providerApproved ? 'rgba(76, 175, 80, 0.15)' : 'rgba(255, 193, 7, 0.18)',
                        border: p.providerApproved ? '1px solid rgba(76,175,80,0.35)' : '1px solid rgba(255,193,7,0.35)'
                      }}>
                        {p.providerApproved ? '✅ Approved' : '⏳ Pending approval'}
                      </span>
                    </div>
                  </div>
                  <button
                    className={p.providerApproved ? 'btn small outline' : 'btn small'}
                    style={{cursor:'pointer', border: p.providerApproved ? '1px solid rgba(0,0,0,0.12)' : 'none'}}
                    onClick={async () => {
                      await api.post(`/admin/providers/${p._id}/approve`, { approved: !p.providerApproved })
                      const p1 = await api.get('/admin/users?role=worker')
                      setProviders(p1.data)
                      const a1 = await api.get('/admin/analytics')
                      setAnalytics(a1.data)
                    }}
                  >
                    {p.providerApproved ? 'Unapprove' : 'Approve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{height:16}} />

      <div className="card">
        <h3 style={{marginTop:0}}>Users</h3>
        {!users ? <Loader/> : users.length === 0 ? (
          <div className="muted">No users yet.</div>
        ) : (
          <div style={{display:'grid', gap:10}}>
            {users.map(u => (
              <div key={u._id} className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.04)'}}>
                <div style={{fontWeight:800}}>{u.name}</div>
                <div className="muted" style={{fontSize:13}}>{u.email}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

import React from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser, logout } from '../lib/auth'

export default function Profile(){
  const nav = useNavigate()
  const user = getUser()

  if (!user) {
    nav('/login')
    return null
  }

  return (
    <div className="container page-enter" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div className="card" style={{ maxWidth: 820, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ marginTop: 0, marginBottom: 6 }}>Profile</h2>
            <div className="muted">Your account details</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn outline" onClick={() => nav('/dashboard')}>Back</button>
            <button className="btn outline" onClick={() => { logout(); nav('/'); }}>Log out</button>
          </div>
        </div>

        <div style={{ height: 16 }} />

        <div className="card" style={{ background: 'var(--bg2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Name</div>
              <div style={{ fontWeight: 700 }}>{user.name || '-'}</div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Role</div>
              <div style={{ fontWeight: 700 }}>{user.role === 'worker' ? 'Service Provider' : 'Customer'}</div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Email</div>
              <div style={{ fontWeight: 700 }}>{user.email || '-'}</div>
            </div>
            <div>
              <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Phone</div>
              <div style={{ fontWeight: 700 }}>{user.phone || '-'}</div>
            </div>
          </div>
        </div>

        <div style={{ height: 16 }} />

        <div className="muted" style={{ fontSize: 12 }}>
          Note: This is a UI-only profile page using the currently stored session data.
        </div>
      </div>
    </div>
  )
}

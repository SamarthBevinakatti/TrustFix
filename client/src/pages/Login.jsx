import React, { useState } from 'react'
import api from '../lib/api'
import { setAuth } from '../lib/auth'
import { useNavigate, Link, useLocation } from 'react-router-dom'

export default function Login(){
  const nav = useNavigate()
  const loc = useLocation()
  const [email, setEmail] = useState(loc?.state?.email || '')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(e){
    e.preventDefault()
    setError('')
    setLoading(true)
    try{
      const { data } = await api.post('/auth/login', { email, password })
      setAuth(data.token, data.user)
      nav('/dashboard')
    }catch(err){
      setError(err?.response?.data?.message || 'Login failed')
    }finally{setLoading(false)}
  }

  return (
    <div className="container page-enter page">
      <div className="split">
        <div className="split-panel">
          <div className="split-left">
            <div className="kicker">Welcome back</div>
            <h2 style={{ marginTop: 10, marginBottom: 8 }}>Sign in to TrustFix</h2>
            <div className="muted" style={{ lineHeight: 1.6 }}>
              Manage bookings, track job progress, and download verification certificates.
            </div>

            <div style={{ height: 18 }} />

            {loc?.state?.justRegistered ? (
              <div className="card" style={{ background: '#EFF6FF', borderColor: 'rgba(37,99,235,0.25)' }}>
                Account created. Please sign in.
              </div>
            ) : null}
            {error && (
              <div className="card" style={{ background: '#FFF7ED', borderColor: 'rgba(245,158,11,0.25)', marginTop: 12 }}>
                {error}
              </div>
            )}

            <form onSubmit={onSubmit} style={{ marginTop: 10 }}>
              <label>Email</label>
              <input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
              <label style={{marginTop:10}}>Password</label>
              <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
              <div style={{display:'flex', justifyContent:'space-between', marginTop:10, gap: 10, flexWrap: 'wrap'}}>
                <span className="muted" style={{fontSize:13}}>Forgot password? <span style={{color:'#2563EB', fontWeight: 700}}>Reset</span></span>
                <Link to="/register" style={{fontSize:13}}>Create account</Link>
              </div>
              <button className="btn" style={{width:'100%', border:'none', marginTop:14}} disabled={loading}>
                {loading ? 'Signing in...' : 'Login'}
              </button>
            </form>
          </div>
        </div>

        <div className="split-panel">
          <div className="split-right">
            <div className="kicker">Fast overview</div>
            <div style={{ marginTop: 10, fontWeight: 800, fontSize: 18 }}>A clean workflow</div>
            <div className="illus-grid">
              <div className="illus-box">
                <div className="title">Bookings</div>
                <div className="desc">Timeline-style tracking of status and updates.</div>
              </div>
              <div className="illus-box">
                <div className="title">Verification</div>
                <div className="desc">Before/after proof with a downloadable certificate.</div>
              </div>
              <div className="illus-box">
                <div className="title">Providers</div>
                <div className="desc">Providers accept jobs so there's no ambiguity.</div>
              </div>
              <div className="illus-box">
                <div className="title">AI Recommend</div>
                <div className="desc">Upload a photo or describe the issue to pick a service.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

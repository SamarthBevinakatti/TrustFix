import React, { useState } from 'react'
import api from '../lib/api'
import { useNavigate, Link } from 'react-router-dom'

export default function Register(){
  const nav = useNavigate()
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', role:'user' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(k,v){ setForm(prev => ({...prev, [k]: v})) }

  async function onSubmit(e){
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password) {
      setError('Name, email and password are required')
      return
    }
    setLoading(true)
    try{
  await api.post('/auth/register', form)
  nav('/login', { state: { justRegistered: true, email: form.email } })
    }catch(err){
      setError(err?.response?.data?.message || 'Register failed')
    }finally{setLoading(false)}
  }

  return (
    <div className="container page-enter page">
      <div className="split">
        <div className="split-panel">
          <div className="split-left">
            <div className="kicker">Get started</div>
            <h2 style={{ marginTop: 10, marginBottom: 8 }}>Create your account</h2>
            <div className="muted" style={{ lineHeight: 1.6 }}>
              Choose whether you're booking services or providing them. You can switch roles later during development.
            </div>

            <div style={{ height: 18 }} />

            {error && (
              <div className="card" style={{ background: '#FFF7ED', borderColor: 'rgba(245,158,11,0.25)', marginBottom: 12 }}>
                {error}
              </div>
            )}

            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div>
                  <label>Name</label>
                  <input className="input" value={form.name} onChange={e=>set('name', e.target.value)} placeholder="Your name" />
                </div>
                <div>
                  <label>Phone</label>
                  <input className="input" value={form.phone} onChange={e=>set('phone', e.target.value)} placeholder="Optional" />
                </div>
              </div>
              <label style={{marginTop:10}}>Email</label>
              <input className="input" value={form.email} onChange={e=>set('email', e.target.value)} placeholder="you@example.com" />
              <label style={{marginTop:10}}>Password</label>
              <input className="input" type="password" value={form.password} onChange={e=>set('password', e.target.value)} placeholder="Create a password" />
              <label style={{marginTop:10}}>Role</label>
              <select className="input" value={form.role} onChange={e=>set('role', e.target.value)}>
                <option value="user">Customer</option>
                <option value="worker">Service Provider</option>
              </select>
              <div style={{display:'flex', justifyContent:'space-between', marginTop:10, gap: 10, flexWrap: 'wrap'}}>
                <span className="muted" style={{fontSize:13}}>Already have an account?</span>
                <Link to="/login" style={{fontSize:13}}>Login</Link>
              </div>
              <button className="btn" style={{width:'100%', border:'none', marginTop:14}} disabled={loading}>
                {loading ? 'Creating...' : 'Register'}
              </button>
            </form>
          </div>
        </div>

        <div className="split-panel">
          <div className="split-right">
            <div className="kicker">What you get</div>
            <div style={{ marginTop: 10, fontWeight: 800, fontSize: 18 }}>Built for trust</div>
            <div className="illus-grid">
              <div className="illus-box">
                <div className="title">Clear pricing</div>
                <div className="desc">Simple ranges and a predictable booking flow.</div>
              </div>
              <div className="illus-box">
                <div className="title">Status tracking</div>
                <div className="desc">See what's pending, in progress, and complete.</div>
              </div>
              <div className="illus-box">
                <div className="title">AI certificate</div>
                <div className="desc">Get a certificate after verification is complete.</div>
              </div>
              <div className="illus-box">
                <div className="title">Monthly packs</div>
                <div className="desc">Choose recurring maintenance plans when needed.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

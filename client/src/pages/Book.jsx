import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { getUser } from '../lib/auth'
import Loader from '../components/Loader'

export default function Book(){
  const { serviceId } = useParams()
  const nav = useNavigate()
  const user = getUser()
  const [service, setService] = useState(null)
  const [form, setForm] = useState({ datetime:'', address:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if(!user) { nav('/login'); return }
    api.get('/services').then(({data}) => {
      const s = data.find(x => x._id === serviceId) || data.find(x => x.slug === serviceId)
      setService(s)
    }).catch(() => setService(null))
  }, [serviceId])

  async function confirm(){
    if(!form.datetime || !form.address){ setError('Please select date/time and address'); return }
    setLoading(true); setError('')
    try{
      const price = Math.round((service.priceMin + service.priceMax) / 2)
      const { data } = await api.post('/bookings', { serviceId: service._id, address: form.address, datetime: new Date(form.datetime), price })
  setSubmitted(true)
  // brief moment so the user sees Step 3 (Track) activate
  setTimeout(() => nav(`/bookings`), 500)
      return data
    }catch(e){
  if (e?.response?.data?.message) setError(e.response.data.message)
  else if (e?.message) setError(e.message)
  else setError('Booking failed')
    }finally{ setLoading(false) }
  }

  return (
    <div className="container page-enter page">
      {!service ? <Loader/> : (
        <div style={{ maxWidth: 920, margin: '0 auto' }}>
          <div className="toolbar" style={{ marginBottom: 12 }}>
            <div>
              <div className="kicker">Booking</div>
              <h2 style={{ margin: '8px 0 0 0' }}>{service.icon} {service.title}</h2>
              <div className="muted" style={{ marginTop: 6 }}>{service.description}</div>
            </div>
          </div>

          {(() => {
            const hasSchedule = Boolean(form.datetime)
            const hasAddress = Boolean(String(form.address || '').trim())
            const canConfirm = hasSchedule && hasAddress
            const step1Active = !canConfirm && !submitted
            const step2Active = canConfirm && !submitted
            const step3Active = submitted

            return (
              <div className="steps" style={{ marginBottom: 12 }}>
                <div className={`step ${step1Active ? 'active' : ''}`}>
                  <div className="dot" />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>Step 1</div>
                    <div className="muted" style={{ fontSize: 12 }}>Schedule</div>
                  </div>
                </div>
                <div className={`step ${step2Active ? 'active' : ''}`}>
                  <div className="dot" />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>Step 2</div>
                    <div className="muted" style={{ fontSize: 12 }}>Confirm</div>
                  </div>
                </div>
                <div className={`step ${step3Active ? 'active' : ''}`}>
                  <div className="dot" />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 13 }}>Step 3</div>
                    <div className="muted" style={{ fontSize: 12 }}>Track</div>
                  </div>
                </div>
              </div>
            )
          })()}

          <div className="split">
            <div className="split-panel">
              <div className="split-left">
                <div className="kicker">Details</div>
                <div style={{ marginTop: 10, fontWeight: 800, fontSize: 18 }}>Choose date & address</div>

                {error && (
                  <div className="card" style={{ background: '#FFF7ED', borderColor: 'rgba(245,158,11,0.25)', marginTop: 12 }}>
                    {error}
                  </div>
                )}

                <label style={{marginTop:12}}>Date & Time</label>
                <input className="input" type="datetime-local" value={form.datetime} onChange={e=>setForm({...form, datetime:e.target.value})} />
                <label style={{marginTop:12}}>Address</label>
                <textarea className="input" rows="3" value={form.address} onChange={e=>setForm({...form, address:e.target.value})} placeholder="House no, street, city" />

                <button className="btn" style={{width:'100%', border:'none', marginTop:14}} disabled={loading} onClick={confirm}>
                  {loading ? 'Confirming...' : 'Confirm Booking'}
                </button>

                {submitted ? (
                  <div className="card" style={{ marginTop: 12, background: '#EFF6FF', borderColor: 'rgba(37,99,235,0.20)' }}>
                    Booking created. Redirecting you to Bookings to track progress…
                  </div>
                ) : null}
              </div>
            </div>

            <div className="split-panel">
              <div className="split-right">
                <div className="kicker">Summary</div>
                <div style={{ marginTop: 10, fontWeight: 800, fontSize: 18 }}>What you pay</div>
                <div className="card" style={{ boxShadow: 'none', marginTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 800 }}>{service.title}</div>
                      <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Estimated range</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 900, color: '#1D4ED8' }}>₹{service.priceMin} – ₹{service.priceMax}</div>
                      <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Final price may vary</div>
                    </div>
                  </div>
                </div>

                <div className="card" style={{ boxShadow: 'none', marginTop: 12, background: '#F9FAFB' }}>
                  <div style={{ fontWeight: 800 }}>After booking</div>
                  <div className="muted" style={{ fontSize: 13, marginTop: 6, lineHeight: 1.6 }}>
                    A provider accepts the job. You'll see status updates in your dashboard and can download a certificate after verification.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

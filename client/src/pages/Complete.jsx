import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../lib/api'
import { getUser } from '../lib/auth'

function fileToBase64(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Complete(){
  const { bookingId } = useParams()
  const nav = useNavigate()
  const user = getUser()
  const [before, setBefore] = useState(null)
  const [after, setAfter] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if(!user) { nav('/login'); return null }
  if (user.role !== 'worker') {
    return (
      <div className="container" style={{paddingTop:24, paddingBottom:48}}>
        <div className="card" style={{maxWidth:720, margin:'0 auto'}}>
          <h2 style={{marginTop:0}}>Service Completion</h2>
          <p className="muted">Only service providers can upload completion images.</p>
        </div>
      </div>
    )
  }

  async function submit(){
    setLoading(true); setError('')
    try{
      const beforeImage = before ? await fileToBase64(before) : null
      const afterImage = after ? await fileToBase64(after) : null
      await api.post(`/bookings/${bookingId}/upload`, { beforeImage, afterImage })
      await api.post(`/bookings/${bookingId}/verify`)
      await api.post(`/ai/verify/${bookingId}`)
      nav(`/result/${bookingId}`)
    }catch(e){
  if (e?.response?.data?.message) setError(e.response.data.message)
  else if (e?.message) setError(e.message)
  else setError('Submit failed')
    }finally{ setLoading(false) }
  }

  return (
    <div className="container" style={{paddingTop:24, paddingBottom:48}}>
      <div className="card" style={{maxWidth:720, margin:'0 auto'}}>
        <h2 style={{marginTop:0}}>Service Completion</h2>
  <p className="muted">Upload before/after images and submit for AI verification. Tip: use smaller images if upload fails.</p>
        {error && <div className="card" style={{background:'#fff8e1'}}>{error}</div>}
        <label>BEFORE image</label>
        <input className="input" type="file" accept="image/*" onChange={e=>setBefore(e.target.files?.[0] || null)} />
        <label style={{marginTop:12}}>AFTER image</label>
        <input className="input" type="file" accept="image/*" onChange={e=>setAfter(e.target.files?.[0] || null)} />
        <button className="btn" style={{width:'100%', border:'none', marginTop:14}} disabled={loading} onClick={submit}>
          {loading ? 'Submitting...' : 'Submit for AI Verification'}
        </button>
      </div>
    </div>
  )
}

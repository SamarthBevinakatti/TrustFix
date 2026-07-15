import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../lib/api'
import Loader from '../components/Loader'

export default function Certificate(){
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)

  useEffect(() => {
    api.get(`/bookings/${bookingId}`).then(({data}) => setBooking(data)).catch(() => setBooking(undefined))
  }, [bookingId])

  if(booking === null) return <div className="container"><Loader/></div>
  if(booking === undefined) return <div className="container" style={{paddingTop:24}}><div className="card">Not found</div></div>

  const date = booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : ''
  const score = booking.cleanlinessScore ?? 0

  return (
    <div className="container" style={{paddingTop:24, paddingBottom:48}}>
      <div className="card" style={{maxWidth:820, margin:'0 auto'}}>
        <div className="certificate">
          <div className="badge">Verified Safe</div>
          <h1 style={{margin:'10px 0'}}>TrustFix Verification Certificate</h1>
          <p className="muted">This certificate confirms the completion and AI verification of the service.</p>
          <div className="cert-grid">
            <div><div className="muted">User</div><div style={{fontWeight:700}}>{booking.user?.name || '-'}</div></div>
            <div><div className="muted">Worker</div><div style={{fontWeight:700}}>{booking.worker?.name || '-'}</div></div>
            <div><div className="muted">Service</div><div style={{fontWeight:700}}>{booking.service?.title || '-'}</div></div>
            <div><div className="muted">Date</div><div style={{fontWeight:700}}>{date}</div></div>
            <div><div className="muted">AI Cleanliness Score</div><div style={{fontWeight:700, color:'#FFB300'}}>{score}/100</div></div>
          </div>
          <div style={{marginTop:18, display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:12}}>
            <div className="muted">Certificate ID: {booking._id}</div>
            <button className="btn" style={{border:'none', cursor:'pointer'}} onClick={() => window.print()}>Print / Save PDF</button>
          </div>
        </div>
      </div>
    </div>
  )
}

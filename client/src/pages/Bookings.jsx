import React, { useEffect, useState } from 'react'
import api from '../lib/api'
import { getUser } from '../lib/auth'
import { Link, useNavigate } from 'react-router-dom'
import Loader from '../components/Loader'
import StatusBadge from '../components/StatusBadge'

export default function Bookings(){
  const user = getUser()
  const nav = useNavigate()
  const [list, setList] = useState(null)

  useEffect(() => {
    if(!user){ nav('/login'); return }
    api.get('/bookings').then(({data}) => setList(data)).catch(() => setList([]))
  }, [])

  if(!user) return null
  return (
  <div className="container page-enter" style={{paddingTop:24, paddingBottom:48}}>
      <div className="card">
        <h2 style={{marginTop:0}}>My Bookings</h2>
        {!list ? <Loader/> : list.length === 0 ? (
          <div className="muted">No bookings yet.</div>
        ) : (
          <div style={{display:'grid', gap:12}}>
            {list.map(b => (
              <div key={b._id} className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.05)'}}>
                <div style={{display:'flex', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
                  <div>
                    <div style={{fontWeight:700}}>{b.service?.title}</div>
                    <div style={{marginTop:6}}>
                      <StatusBadge status={b.status} />
                    </div>
                    <div className="muted" style={{fontSize:13}}>When: {b.datetime ? new Date(b.datetime).toLocaleString() : '-'}</div>
                    {user.role === 'user' && (
                      <div className="muted" style={{fontSize:13}}>
                        Provider: {b.worker?.name ? b.worker.name : 'Not assigned yet'}
                      </div>
                    )}
                  </div>
                  <div style={{display:'flex', gap:8}}>
                    {user.role === 'user' && b.status === 'Completed' ? (
                      <Link to={`/result/${b._id}`} className="btn small">Review</Link>
                    ) : null}
                    {user.role === 'worker' && b.status === 'Pending' && (
                      <button className="btn small" style={{border:'none', cursor:'pointer'}} onClick={async() => {
                        await api.post(`/bookings/${b._id}/accept`); const {data} = await api.get('/bookings'); setList(data)
                      }}>Accept</button>
                    )}

                    <Link to={`/result/${b._id}`} className="btn small outline">View details</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

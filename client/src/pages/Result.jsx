import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../lib/api'
import Loader from '../components/Loader'
import { getUser } from '../lib/auth'
import StarRating from '../components/StarRating'

function fileToBase64(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Result(){
  const { bookingId } = useParams()
  const [data, setData] = useState(null)
  const user = getUser()

  const [review, setReview] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [tags, setTags] = useState([])
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    api.get(`/ai/result/${bookingId}`).then(({data}) => setData(data)).catch(() => setData({ cleanlinessScore:0, booking:null }))
  }, [bookingId])

  useEffect(() => {
    if (!user) return
    api.get(`/reviews/${bookingId}`).then(({ data }) => {
      if (data) {
        setReview(data)
      }
    }).catch(() => {})
  }, [bookingId])

  function toggleTag(t){
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])
  }

  async function submitReview(){
    setSaving(true)
    setSaveError('')
    try {
      const photoBase64 = photo ? await fileToBase64(photo) : ''
      const { data } = await api.post(`/reviews/${bookingId}`, {
        rating,
        comment,
        tags,
        photo: photoBase64
      })
      setReview(data)
    } catch (e) {
      setSaveError(e?.response?.data?.message || 'Failed to submit review')
    } finally {
      setSaving(false)
    }
  }

  if(!data) return <div className="container"><Loader/></div>
  const booking = data.booking
  return (
    <div className="container" style={{paddingTop:24, paddingBottom:48}}>
      <div className="card">
        <div style={{display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:12}}>
          <div>
            <h2 style={{marginTop:0}}>AI Verification Result</h2>
            <div className="muted">Cleanliness Score</div>
            <div style={{fontSize:44, fontWeight:700, color:'#FFB300'}}>{data.cleanlinessScore}</div>
            <div style={{fontWeight:700}}>Service Verified ✅</div>
          </div>
          <div>
            <Link to={`/certificate/${bookingId}`} className="btn">Download Certificate</Link>
          </div>
        </div>

        <div style={{height:16}} />
        <h3>Before / After</h3>
        {!booking ? <div className="muted">No data.</div> : (
          <div className="grid">
            <div className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.05)'}}>
              <div style={{fontWeight:700}}>Before</div>
              {booking.beforeImage ? <img alt="before" src={booking.beforeImage} style={{width:'100%', borderRadius:10, marginTop:8}} /> : <div className="muted">No image</div>}
            </div>
            <div className="card" style={{boxShadow:'none', border:'1px solid rgba(0,0,0,0.05)'}}>
              <div style={{fontWeight:700}}>After</div>
              {booking.afterImage ? <img alt="after" src={booking.afterImage} style={{width:'100%', borderRadius:10, marginTop:8}} /> : <div className="muted">No image</div>}
            </div>
          </div>
        )}
      </div>

      {/* Review & Rating (customer + provider read-only) */}
      {user ? (
        <div className="card" style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ marginTop: 0, marginBottom: 6 }}>{user?.role === 'worker' ? 'Customer Review' : 'Review & Rating'}</h3>
              <div className="muted">
                {user?.role === 'worker'
                  ? 'See what the customer shared about your service.'
                  : 'Help others by sharing your experience.'}
              </div>
            </div>
            {review ? (
              <div className="muted" style={{ fontSize: 13, alignSelf: 'end' }}>Submitted</div>
            ) : null}
          </div>

          <div style={{ height: 12 }} />

          {review ? (
            <div className="card" style={{ boxShadow: 'none', background: 'var(--bg2)' }}>
              <div className="card" style={{ boxShadow: 'none', background: '#EFF6FF', borderColor: 'rgba(37,99,235,0.25)', padding: 14 }}>
                <div style={{ fontWeight: 900 }}>Thank you! Your review was submitted.</div>
                <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
                  {booking?.worker?.name ? (
                    <>You reviewed <span style={{ fontWeight: 900, color: '#1D4ED8' }}>{booking.worker.name}</span> for <span style={{ fontWeight: 900 }}>{booking?.service?.title || 'this service'}</span>.</>
                  ) : (
                    <>Your feedback helps keep TrustFix reliable and transparent.</>
                  )}
                </div>
              </div>

              <div style={{ height: 12 }} />

              <StarRating value={Number(review.rating || 0)} size="lg" />
              {Array.isArray(review.tags) && review.tags.length ? (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                  {review.tags.map(t => (
                    <span key={t} className="status-badge" style={{ background: '#EFF6FF', borderColor: 'rgba(37,99,235,0.20)' }}>{t}</span>
                  ))}
                </div>
              ) : null}
              {review.comment ? (
                <div style={{ marginTop: 10, lineHeight: 1.7 }}>{review.comment}</div>
              ) : (
                <div className="muted" style={{ marginTop: 10 }}>No written review.</div>
              )}
              {review.photo ? (
                <div style={{ marginTop: 12 }}>
                  <div className="muted" style={{ fontSize: 12, marginBottom: 6 }}>Photo</div>
                  <img alt="review" src={review.photo} style={{ width: '100%', maxWidth: 480, borderRadius: 12, border: '1px solid var(--border)' }} />
                </div>
              ) : null}

              <div style={{ height: 12 }} />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <Link to="/bookings" className="btn small">Back to bookings</Link>
                <Link to="/dashboard" className="btn small outline">Dashboard</Link>
              </div>
            </div>
          ) : user?.role === 'worker' ? (
            <div className="card" style={{ boxShadow: 'none', background: 'var(--bg2)' }}>
              <div style={{ fontWeight: 900 }}>No review yet</div>
              <div className="muted" style={{ marginTop: 6, lineHeight: 1.6 }}>
                The customer can submit a rating after the service is completed.
              </div>
            </div>
          ) : (
            <>
              <StarRating value={rating} onChange={setRating} size="lg" />

              <div style={{ height: 10 }} />
              <div className="muted" style={{ fontSize: 12, fontWeight: 800 }}>Tags</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {['On Time', 'Professional', 'Clean Work'].map(t => (
                  <button
                    key={t}
                    type="button"
                    className="btn small outline"
                    onClick={() => toggleTag(t)}
                    style={{
                      borderColor: tags.includes(t) ? 'rgba(37,99,235,0.50)' : 'rgba(37,99,235,0.25)',
                      background: tags.includes(t) ? '#EFF6FF' : '#fff'
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <label style={{ marginTop: 12 }}>Written review</label>
              <textarea
                className="input"
                rows="4"
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Example: Very fast service, clean work."
              />

              <label style={{ marginTop: 12 }}>Upload photo (optional)</label>
              <input className="input" type="file" accept="image/*" onChange={e => setPhoto(e.target.files?.[0] || null)} />

              {saveError ? (
                <div className="card" style={{ background: '#FFF7ED', borderColor: 'rgba(245,158,11,0.25)', marginTop: 12 }}>
                  {saveError}
                </div>
              ) : null}

              <button
                className="btn"
                style={{ border: 'none', marginTop: 14 }}
                disabled={saving}
                onClick={submitReview}
              >
                {saving ? 'Submitting...' : 'Submit Review'}
              </button>
            </>
          )}
        </div>
      ) : null}
    </div>
  )
}

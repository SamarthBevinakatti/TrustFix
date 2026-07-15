import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

export default function Recommend(){
  const user = getUser()
  const nav = useNavigate()

  const [photo, setPhoto] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function onAnalyze(){
    if (!user) { nav('/login'); return }
    setError('')
    setLoading(true)
    try {
      const imageBase64 = photo ? await fileToBase64(photo) : null
      const { data } = await api.post('/ai/recommend', { imageBase64, text })

      // Find matching service so we can deep link to booking
      const { data: services } = await api.get('/services')
      const svc = services.find(s => s.slug === data?.suggestion?.slug) || null

      setResult({ ...data, service: svc })
    } catch (e) {
      setError(e?.response?.data?.message || 'AI recommendation failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div className="card" style={{ maxWidth: 760, margin: '0 auto' }}>
        <h2 style={{ marginTop: 0 }}>AI Service Recommendation</h2>
        <p className="muted">Upload a photo (leakage, wiring issue, dirt) and/or type a short description. We'll suggest the right service.</p>

        {error ? <div className="card" style={{ background: '#fff8e1', marginTop: 12 }}>{error}</div> : null}

        <label style={{ marginTop: 12 }}>Upload photo (optional)</label>
        <input className="input" type="file" accept="image/*" onChange={e => setPhoto(e.target.files?.[0] || null)} />

        <label style={{ marginTop: 12 }}>Describe the issue (recommended)</label>
        <textarea
          className="input"
          rows="3"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Example: water leaking from pipe under sink / sparking socket / bad smell and stains"
        />

        <button className="btn" style={{ width: '100%', border: 'none', marginTop: 14 }} disabled={loading} onClick={onAnalyze}>
          {loading ? 'Analyzing...' : 'Get Recommendation'}
        </button>

        {result ? (
          <div className="card" style={{ marginTop: 14, boxShadow: 'none', border: '1px solid rgba(0,0,0,0.06)' }}>
            <div style={{ fontWeight: 800 }}>Suggested service</div>
            <div style={{ marginTop: 6, fontSize: 18 }}>
              {result?.suggestion?.title || '—'}
            </div>
            <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>
              Confidence: {Math.round((result.confidence || 0) * 100)}%
            </div>
            {Array.isArray(result.hints) && result.hints.length ? (
              <div className="muted" style={{ fontSize: 13, marginTop: 6 }}>Reason: {result.hints.join(', ')}</div>
            ) : null}

            {result.service ? (
              <button
                className="btn"
                style={{ border: 'none', marginTop: 12 }}
                onClick={() => nav(`/book/${result.service._id}`)}
              >
                Book {result.service.title}
              </button>
            ) : (
              <div className="muted" style={{ fontSize: 13, marginTop: 10 }}>Service not found in catalog. Try seeding services.</div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

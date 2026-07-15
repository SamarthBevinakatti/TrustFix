import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../lib/api'
import { getUser } from '../lib/auth'
import Loader from '../components/Loader'
import { connectSocket, getSocket } from '../lib/socket'

function fileToBase64(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function formatTime(ts){
  try { return new Date(ts).toLocaleString() } catch { return '' }
}

export default function Chat(){
  const { bookingId } = useParams()
  const nav = useNavigate()
  const user = getUser()

  const [booking, setBooking] = useState(null)
  const [messages, setMessages] = useState(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const bottomRef = useRef(null)

  const socket = useMemo(() => getSocket(), [])

  useEffect(() => {
    // Enable realtime chat when socket.io-client is available.
    connectSocket().catch(() => {})
  }, [])

  useEffect(() => {
    if (!user) { nav('/login'); return }

    async function load(){
      const b = await api.get(`/bookings/${bookingId}`)
      setBooking(b.data)
      const { data } = await api.get(`/chat/${bookingId}`)
      setMessages(data)
    }

    load().catch((e) => {
      setError(e?.response?.data?.message || 'Failed to load chat')
      setMessages([])
    })
  }, [bookingId])

  useEffect(() => {
    if (!messages) return
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages?.length])

  useEffect(() => {
    if (!user) return

    socket.emit('joinBooking', { bookingId })

    const onNew = (msg) => {
      if (String(msg.booking) !== String(bookingId)) return
      setMessages(prev => (prev ? [...prev, msg] : [msg]))
    }

    socket.on('chat:new', onNew)
    return () => {
      socket.off('chat:new', onNew)
    }
  }, [bookingId, user])

  async function send(payload){
    setError('')
    setSending(true)
    try {
      socket.emit('chat:send', { bookingId, ...payload })
    } catch (e) {
      setError('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  if (!user) return null

  return (
  <div className="container page-enter" style={{ paddingTop: 24, paddingBottom: 48 }}>
      <div className="card" style={{ maxWidth: 860, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ marginTop: 0, marginBottom: 4 }}>Chat</h2>
            <div className="muted" style={{ fontSize: 13 }}>
              Booking: {booking?.service?.title || bookingId}
            </div>
          </div>
          <button className="btn small outline" onClick={() => nav('/bookings')}>Back</button>
        </div>

        {error ? <div className="card" style={{ background: '#fff8e1', marginTop: 12 }}>{error}</div> : null}

  <div className="card" style={{ marginTop: 12, height: 380, overflow: 'auto', boxShadow: 'none', border: '1px solid rgba(0,0,0,0.12)' }}>
          {!messages ? <Loader/> : messages.length === 0 ? (
            <div className="muted">No messages yet.</div>
          ) : (
            <div style={{ display: 'grid', gap: 10 }}>
              {messages.map((m) => {
                const mine = String(m.sender) === String(user._id)
                return (
                  <div key={m._id || m.createdAt} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                    <div className="card" style={{
                      maxWidth: '76%',
                      margin: 0,
                      background: mine ? 'var(--grad-1)' : 'var(--surface-strong)',
                      boxShadow: 'none',
                      border: '1px solid var(--border)'
                    }}>
                      <div style={{ fontSize: 12 }} className="muted">{formatTime(m.createdAt)}</div>
                      {m.type === 'image' && m.image ? (
                        <img src={m.image} alt="chat" style={{ width: '100%', borderRadius: 10, marginTop: 6 }} />
                      ) : null}
                      {m.type === 'location' && m.location?.lat != null && m.location?.lng != null ? (
                        <div style={{ marginTop: 6 }}>
                          <div style={{ fontWeight: 700 }}>📍 Location</div>
                          <div className="muted" style={{ fontSize: 13 }}>{m.location.label || `${m.location.lat}, ${m.location.lng}`}</div>
                          <a
                            href={`https://www.google.com/maps?q=${m.location.lat},${m.location.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ fontSize: 13 }}
                          >
                            Open in Maps
                          </a>
                        </div>
                      ) : null}
                      {m.text ? <div style={{ marginTop: 6, whiteSpace: 'pre-wrap' }}>{m.text}</div> : null}
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10, marginTop: 12 }}>
          <textarea
            className="input"
            rows="2"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type message / instructions..."
          />

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              className="btn"
              style={{ border: 'none' }}
              disabled={sending || !text.trim()}
              onClick={async () => {
                const t = text.trim()
                setText('')
                await send({ type: 'text', text: t })
              }}
            >
              Send
            </button>

            <label className="btn outline" style={{ cursor: 'pointer' }}>
              Send Image
              <input
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={async (e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (!f) return
                  const img = await fileToBase64(f)
                  await send({ type: 'image', image: img })
                }}
              />
            </label>

            <button
              className="btn outline"
              disabled={sending || !('geolocation' in navigator)}
              onClick={() => {
                if (!navigator.geolocation) return
                navigator.geolocation.getCurrentPosition(
                  async (pos) => {
                    await send({
                      type: 'location',
                      location: { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'Current location' }
                    })
                  },
                  () => setError('Location permission denied')
                )
              }}
            >
              Share Location
            </button>
          </div>

          <div className="muted" style={{ fontSize: 12 }}>
            Tip: Chat works only after a provider accepts the booking.
          </div>
        </div>
      </div>
    </div>
  )
}

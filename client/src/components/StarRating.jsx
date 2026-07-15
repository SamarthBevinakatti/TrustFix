import React from 'react'

function Star({ filled }) {
  return (
    <span
      aria-hidden
      style={{
        display: 'inline-block',
        width: 18,
        textAlign: 'center',
        color: filled ? '#2563EB' : '#D1D5DB',
        fontSize: 18,
        lineHeight: '18px'
      }}
    >
      ★
    </span>
  )
}

export default function StarRating({ value = 0, onChange, size = 'md' }) {
  const clamped = Math.max(0, Math.min(5, Number(value) || 0))
  const fontSize = size === 'lg' ? 22 : 18

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
      <div style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
        {[1,2,3,4,5].map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange?.(n)}
            style={{
              border: 0,
              background: 'transparent',
              padding: 0,
              cursor: 'pointer',
              lineHeight: '1',
              fontSize
            }}
            aria-label={`Rate ${n} stars`}
          >
            <Star filled={clamped >= n} />
          </button>
        ))}
      </div>
      <div className="muted" style={{ fontSize: 13 }}>
        <span style={{ fontWeight: 900, color: '#111827' }}>{clamped.toFixed(1)}</span> / 5.0
      </div>
    </div>
  )
}

import React from 'react'

export default function StatusBadge({ status }){
  const s = status || 'Pending'
  const map = {
    'Pending': { text: 'Pending', icon: '⏳', tone: 'pending' },
    'In Progress': { text: 'In Progress', icon: '🛠️', tone: 'progress' },
    'Completed': { text: 'Completed', icon: '✅', tone: 'done' }
  }
  const cfg = map[s] || { text: s, icon: 'ℹ️', tone: 'pending' }
  return (
    <span className={`status-badge ${cfg.tone}`}>
      <span className="status-icon">{cfg.icon}</span>
      {cfg.text}
    </span>
  )
}

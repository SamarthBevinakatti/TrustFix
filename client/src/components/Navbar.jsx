import React, { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { getUser } from '../lib/auth'

export default function Navbar(){
  const [user, setUser] = useState(() => getUser())

  useEffect(() => {
    // Keep navbar in sync with auth changes.
    // Note: the 'storage' event fires across tabs; we still re-check on focus.
    const sync = () => setUser(getUser())
    window.addEventListener('storage', sync)
    window.addEventListener('focus', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('focus', sync)
    }
  }, [])

  return (
    <nav className="navbar">
      <div className="container nav-inner">
        <div className="logo">TrustFix</div>

        <div className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/bookings">Bookings</NavLink>
          <NavLink to="/recommend">AI Recommend</NavLink>
          {user ? <NavLink to="/profile">Profile</NavLink> : null}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {user ? (
            <Link to="/dashboard" className="btn small">Open app</Link>
          ) : (
            <>
              <Link to="/login" className="btn small outline">Login</Link>
              <Link to="/register" className="btn small">Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

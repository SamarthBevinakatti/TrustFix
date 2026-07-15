import React from 'react'
import { Link } from 'react-router-dom'

export default function ServiceCard({service}){
  return (
    <div className="card service-card">
      <div className="icon">{service.icon || '🔧'}</div>
      <h3>{service.title}</h3>
      <p className="muted">{service.description}</p>
      <p className="price">₹{service.priceMin} - ₹{service.priceMax}</p>
      <Link to={`/book/${service._id || service.slug}`} className="btn">Book Now</Link>
    </div>
  )
}

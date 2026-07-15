import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Book from './pages/Book'
import Bookings from './pages/Bookings'
import Complete from './pages/Complete'
import Result from './pages/Result'
import Certificate from './pages/Certificate'
import Recommend from './pages/Recommend'
import Profile from './pages/Profile'
import Navbar from './components/Navbar'

export default function App(){
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/login' element={<Login/>} />
        <Route path='/register' element={<Register/>} />
        <Route path='/dashboard' element={<Dashboard/>} />
        <Route path='/book/:serviceId' element={<Book/>} />
        <Route path='/bookings' element={<Bookings/>} />
        <Route path='/complete/:bookingId' element={<Complete/>} />
        <Route path='/result/:bookingId' element={<Result/>} />
        <Route path='/certificate/:bookingId' element={<Certificate/>} />
  <Route path='/recommend' element={<Recommend/>} />
  <Route path='/profile' element={<Profile/>} />
      </Routes>
    </div>
  )
}

# TrustFix — AI Powered Verified Home Services Platform

Full-stack MERN demo app scaffold for hackathons.

## Features
- JWT auth + role-based access (user/worker)
- Services catalog (seeded) + bookings
- Worker flow: accept job, upload before/after, submit for AI verification
- Mock AI verification (cleanliness score 0–100)
- Certificate page (print/save as PDF)
- Modern UI: white background + yellow accent, rounded cards, soft shadows

## Project structure
- `server/` Node + Express + Mongoose REST API
- `client/` React (Vite) UI

## Run locally (Windows PowerShell)

### 1) Server
```powershell
cd "D:\all samarth\solo-coder\server"
npm install
npm run dev
```

### 2) Client
Open a second terminal:
```powershell
cd "D:\all samarth\solo-coder\client"
npm install
npm run dev
```

Then open the Vite URL shown in the client terminal.

## Demo flow
1. Open `/register` and create a **User**.
2. Book a service from Home/Dashboard.
3. Open an incognito window, register as **Service Provider**.
4. Go to `/bookings` or `/dashboard`, accept the job, upload before/after images.
5. View `/result/:bookingId` and download `/certificate/:bookingId`.

## Notes
- Backend uses **mongodb-memory-server** by default (no external MongoDB needed).
- If you want a real DB, copy `server/.env.example` to `server/.env` and set `MONGO_URI`.

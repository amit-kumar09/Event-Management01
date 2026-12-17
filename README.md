# S.K Tent House — Booking & Event Management Platform

**Proprietor:** चन्द्रभान निषाद (ChandraBhan Nishad)  
**Address:** Khampur Bijhuri, Sultanpur, Uttar Pradesh, India  
**Contact:** 7016948282 / 9265079958

## Overview
A full-stack wedding tent house booking and management application for **S.K Tent House** featuring bilingual English & Hindi support, a public storefront, customer dashboard, and an administrator console.

## Tech Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React, React Hot Toast
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), Bcrypt (`bcryptjs`), Multer, Cookie Parser, Helmet, Express Rate Limit, CORS
- **Database:** SQLite (`better-sqlite3`) persisted at `./data/sktenthouse.db`

## Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional environment configuration (copy `.env.example` to `.env`):
   - `ADMIN_EMAIL` (default `admin@sktenthouse.in`)
   - `ADMIN_INITIAL_PASSWORD` (if left blank, visit `/admin/login` on first run to set your admin password via the bootstrap form)
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## REST API Reference
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/change-password`, `GET /api/auth/admin-status`, `POST /api/auth/admin-bootstrap`
- **Services:** `GET /api/services`, `GET /api/services/:id`, `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id`
- **Packages:** `GET /api/packages`, `GET /api/packages/:id`, `POST /api/packages`, `PUT /api/packages/:id`, `DELETE /api/packages/:id`
- **Bookings:** `POST /api/bookings`, `GET /api/bookings/my-bookings`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/cancel`, `GET /api/admin/bookings`, `PATCH /api/admin/bookings/:id/status`, `PATCH /api/admin/bookings/:id/price`
- **Payments:** `POST /api/admin/payments`, `GET /api/bookings/:id/payments`
- **Customers:** `GET /api/customers/profile`, `PUT /api/customers/profile`, `GET /api/admin/customers`, `GET /api/admin/customers/:id/bookings`, `PATCH /api/admin/customers/:id/status`
- **Gallery:** `GET /api/gallery`, `POST /api/gallery`, `PUT /api/gallery/:id`, `DELETE /api/gallery/:id`
- **Enquiries:** `POST /api/enquiries`, `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/:id/status`, `DELETE /api/admin/enquiries/:id`
- **Settings & Dashboard:** `GET /api/settings`, `PUT /api/admin/settings`, `GET /api/admin/dashboard`

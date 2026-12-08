# Ship Planned Maintenance System (PMS)

A modern enterprise vessel, machinery, and ship maintenance management system. Fully dynamic, modular, and scalable.

## Tech Stack

- **Backend:** Node.js, Express, Prisma
- **Database:** MySQL
- **Frontend:** React, Ant Design, Recharts
- **Auth:** JWT + Role-Based Access Control

## Features

- **8 Core Modules:** Vessels, Departments, Equipment Register, Maintenance Jobs, Schedules, Work Orders, Maintenance History, Spare Parts
- **Hierarchical Equipment:** Vessel → Department → Equipment → Sub-Equipment → Parts (infinite nesting)
- **Dynamic Scheduling:** Running Hours, Days, Weeks, Months, Years, Condition Based
- **Work Order System:** Assignment, priority, attachments, completion reports
- **Spare Parts:** Stock tracking, low stock alerts, auto-consumption on job completion
- **Dashboard:** Upcoming/overdue maintenance, charts, calendar
- **RBAC:** Super Admin, Fleet Manager, Chief Engineer, Deck Officer, Electrician, Technician

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, JWT_SECRET

npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Backend runs on http://localhost:5001

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:3001

### 3. Login
- **Email:** admin@shippms.com
- **Password:** admin123

## Docker

```bash
docker-compose up -d
```

- Frontend: http://localhost:3001
- Backend API: http://localhost:5001
- MySQL: localhost:3306

## Project Structure

```
backend/
  prisma/schema.prisma   # Database schema
  src/
    index.js             # Express app
    routes/              # API routes
    middleware/auth.js   # JWT + RBAC
    services/           # Scheduling engine
  scripts/seed.js       # Seed data

frontend/
  src/
    api/client.js       # Axios + JWT
    context/AuthContext.jsx
    layouts/MainLayout.jsx
    pages/              # All modules
```

## API

See [docs/API.md](docs/API.md) for full API documentation.

## Seed Data

- 1 vessel (MV Ocean Star)
- 3 departments (Engine Room, Deck, Electrical)
- 10 components (hierarchical: Main Engine → Fuel Pump → Cylinder → Piston → Piston Rings)
- 20 maintenance jobs
- 5 spare parts
- Admin user

## Extensibility

The system is designed for future modules:
- Predictive Maintenance
- IoT Engine Sensors
- Fuel Monitoring
- Fleet Analytics

Metadata and JSON fields support dynamic extension without schema changes.

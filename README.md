# Enterprise Ship Planned Maintenance System (PMS)

A comprehensive vessel machinery, equipment, spare parts, and maintenance management system with fleet support, RBAC, and AI-ready architecture.

## Tech Stack

- **Backend:** Node.js, Express.js, Prisma ORM
- **Database:** MySQL
- **Frontend:** React, Ant Design, Recharts
- **Auth:** JWT + Role-Based Access Control (RBAC)
- **File Upload:** Multer

## Quick Start

### 1. Database Setup

Ensure MySQL is running. Create database:
```sql
CREATE DATABASE ship_pms;
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL, e.g.:
# DATABASE_URL="mysql://root:password@localhost:3306/ship_pms"

npm install
npx prisma db push
npm run db:seed
npm run dev
```

Backend runs on **http://localhost:5000**

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on **http://localhost:3001** (proxies /api to backend)

### 4. Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shippms.com | admin123 |
| Manager | manager@shippms.com | admin123 |
| Fleet Manager | fleet@shippms.com | admin123 |
| Chief Engineer | chief@shippms.com | admin123 |
| Supervisor | supervisor@shippms.com | admin123 |
| Worker | worker@shippms.com | admin123 |

## Docker Deployment

```bash
docker-compose up -d
# Then run migrations and seed:
docker-compose exec backend npx prisma db push
docker-compose exec backend npm run db:seed
```

## Core Modules

1. **Vessel Management** - Fleet, vessel types, certificates
2. **Department Management** - Engine room, deck, electrical
3. **Equipment Register** - Component tree with parent-child hierarchy
4. **Maintenance Job Library** - Jobs, procedures, intervals, tools, spares
5. **Maintenance Scheduling** - Running hours, days, weeks, months, condition-based
6. **Work Order System** - Assign, complete, attachments, spare usage
7. **Maintenance History** - Records for reliability analysis
8. **Spare Parts Inventory** - Stock, suppliers, transactions, low-stock alerts

## API Documentation

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for full REST API reference.

## Database Schema

Enterprise schema with 50+ tables including:
- RBAC: Users, Roles, Permissions, RolePermissions
- Fleet: Vessels, VesselTypes, VesselCertificates
- Equipment: Components, ComponentTypes, ComponentLocations (parent_id hierarchy)
- Maintenance: MaintenanceJobs, JobProcedures, JobIntervals, JobTools, JobSpares
- Schedules: MaintenanceSchedule with interval types
- Work Orders: WorkOrder, WorkOrderTask, WorkOrderAttachment
- History: MaintenanceHistory, FailureLog, BreakdownHistory
- Spares: SparePart, Supplier, SpareTransaction, SparePurchase
- AI-ready: AiSensorData, MachineHealthData, VibrationData, TemperatureData

## Project Structure

```
mymachine/
├── backend/           # Node.js + Express + Prisma API
│   ├── prisma/        # Schema, migrations
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── middleware/
│   │   └── services/
│   └── scripts/       # Seed script
├── frontend/          # React dashboard
│   └── src/
│       ├── pages/
│       ├── layouts/
│       └── api/
├── docker-compose.yml
└── API_DOCUMENTATION.md
```

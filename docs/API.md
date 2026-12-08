# Ship PMS - API Documentation

Base URL: `http://localhost:5001/api`

## Authentication

All endpoints except `/auth/login` and `/auth/register` require a JWT token in the header:

```
Authorization: Bearer <token>
```

### POST /auth/login
```json
{ "email": "admin@shippms.com", "password": "admin123" }
```

### POST /auth/register
```json
{ "email": "user@example.com", "password": "secret", "name": "User Name", "roleId": 2 }
```

---

## Vessels
- `GET /vessels` - List all vessels
- `GET /vessels/:id` - Get vessel by ID
- `POST /vessels` - Create vessel (Fleet Manager+)
- `PUT /vessels/:id` - Update vessel
- `DELETE /vessels/:id` - Soft delete vessel

---

## Departments
- `GET /departments?vesselId=1` - List departments (optional vessel filter)
- `GET /departments/:id` - Get department
- `POST /departments` - Create department
- `PUT /departments/:id` - Update department
- `DELETE /departments/:id` - Soft delete

---

## Components (Equipment)
- `GET /components?vesselId=1&departmentId=1&parentId=null` - List components
- `GET /components/tree?vesselId=1` - Get hierarchical tree
- `GET /components/:id` - Get component
- `POST /components` - Create component
- `PUT /components/:id` - Update component
- `DELETE /components/:id` - Soft delete

---

## Maintenance Jobs
- `GET /jobs?category=Preventive` - List jobs
- `GET /jobs/:id` - Get job
- `POST /jobs` - Create job
- `PUT /jobs/:id` - Update job
- `DELETE /jobs/:id` - Delete job
- `POST /jobs/:jobId/attach/:componentId` - Attach job to component
- `DELETE /jobs/:jobId/detach/:componentId` - Detach job

---

## Schedules
- `GET /schedules?vesselId=1&overdue=true&upcoming=true` - List schedules
- `GET /schedules/:id` - Get schedule
- `POST /schedules` - Create schedule
- `PUT /schedules/:id` - Update schedule
- `POST /schedules/:id/recalculate` - Recalculate next due
- `DELETE /schedules/:id` - Soft delete

**Interval types:** RUNNING_HOURS, DAYS, WEEKS, MONTHS, YEARS, CONDITION_BASED

---

## Work Orders
- `GET /workorders?vesselId=1&status=Open&componentId=1` - List work orders
- `GET /workorders/:id` - Get work order
- `POST /workorders` - Create work order
- `PUT /workorders/:id` - Update work order
- `POST /workorders/:id/complete` - Complete work order (with completionReport, maintenanceNotes, runningHoursAtCompletion, sparePartUsages)
- `POST /workorders/:id/attachments` - Upload files (multipart/form-data)
- `DELETE /workorders/:id` - Soft delete

---

## Maintenance History
- `GET /maintenance-history?componentId=1&vesselId=1&workOrderId=1` - List history
- `GET /maintenance-history/:id` - Get record
- `POST /maintenance-history` - Add record

---

## Spare Parts
- `GET /spares?vesselId=1&lowStock=true` - List spare parts
- `GET /spares/:id` - Get spare part
- `POST /spares` - Create spare part
- `PUT /spares/:id` - Update spare part
- `POST /spares/:id/adjust` - Adjust stock `{ quantity, type: 'in'|'out' }`
- `DELETE /spares/:id` - Soft delete

---

## Reports
- `GET /reports/maintenance-summary?vesselId=1&startDate=&endDate=` - Maintenance summary
- `GET /reports/work-order-summary?vesselId=1&status=` - Work order summary
- `GET /reports/spare-parts-usage?vesselId=1&startDate=&endDate=` - Spare parts usage
- `GET /reports/export/maintenance?vesselId=1&format=csv` - Export CSV

---

## Dashboard
- `GET /dashboard/analytics?vesselId=1` - Dashboard stats and widgets
- `GET /dashboard/calendar?vesselId=1&start=&end=` - Calendar events

---

## Users
- `GET /users` - List users (Super Admin, Fleet Manager)
- `GET /users/list` - Lightweight list for assignment dropdowns
- `GET /users/roles` - List roles
- `GET /users/:id` - Get user
- `POST /users` - Create user (Super Admin)
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Deactivate user

---

## Notifications
- `GET /notifications?unreadOnly=true` - List notifications
- `PUT /notifications/:id/read` - Mark as read
- `PUT /notifications/read-all` - Mark all as read

---

## Roles
- SUPER_ADMIN - Full access
- FLEET_MANAGER - Fleet-wide management
- CHIEF_ENGINEER - Engine room
- DECK_OFFICER - Deck operations
- ELECTRICIAN - Electrical
- TECHNICIAN - General maintenance

# Ship PMS - API Documentation

## Base URL
- Development: `http://localhost:5000/api`
- Production: `https://your-domain.com/api`

## Authentication

All protected endpoints require `Authorization: Bearer <token>` header.

### POST /api/auth/login
Login with email and password.

**Request:**
```json
{
  "email": "admin@shippms.com",
  "password": "admin123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "...",
  "expiresIn": 604800,
  "user": {
    "id": 1,
    "email": "admin@shippms.com",
    "name": "System Admin",
    "role": { "code": "ADMIN", "name": "Admin" },
    "vessel": null,
    "permissions": ["CREATE_WORK_ORDERS", "COMPLETE_MAINTENANCE", ...]
  }
}
```

### POST /api/auth/refresh
Refresh access token using refresh token.

**Request:**
```json
{
  "refreshToken": "<refresh_token>"
}
```

### POST /api/auth/register
Register new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "User Name",
  "roleId": 2
}
```

---

## Fleet & Vessels

### GET /api/vessels
List all vessels (includes vesselType, department count, component count).

### GET /api/vessels/:id
Get vessel by ID (includes departments, certificates).

### POST /api/vessels
Create vessel. (Admin, Manager, Fleet Manager)

**Request:** `{ name, imoNumber?, callSign?, flag?, vesselTypeId?, buildYear?, grossTonnage? }`

### PUT /api/vessels/:id
Update vessel.

### DELETE /api/vessels/:id
Soft-delete vessel.

### GET /api/vessel-types
List vessel types (Bulk, Tanker, Container, etc.).

---

## Departments

### GET /api/departments
List departments. Query: `?vesselId=1`

### POST /api/departments
Create department.

### PUT /api/departments/:id
Update department.

### DELETE /api/departments/:id
Soft-delete department.

---

## Equipment / Components

### GET /api/components
List components. Query: `?vesselId=1&departmentId=1&parentId=null`

### GET /api/components/tree
Get component tree. Query: `?vesselId=1`

### GET /api/components/:id
Get component by ID.

### POST /api/components
Create component.

### PUT /api/components/:id
Update component.

### DELETE /api/components/:id
Soft-delete component.

### GET /api/component-types
List component types (Engine, Pump, Generator, etc.).

---

## Maintenance Jobs

### GET /api/jobs
List maintenance jobs.

### POST /api/jobs
Create maintenance job.

### PUT /api/jobs/:id
Update maintenance job.

### DELETE /api/jobs/:id
Delete maintenance job.

---

## Maintenance Schedules

### GET /api/schedules
List schedules. Query: `?vesselId=1&overdue=true`

### POST /api/schedules
Create schedule.

### PUT /api/schedules/:id
Update schedule.

---

## Work Orders

### GET /api/workorders
List work orders. Query: `?vesselId=1&status=Completed`

### GET /api/workorders/:id
Get work order by ID.

### POST /api/workorders
Create work order.

### PUT /api/workorders/:id
Update work order.

### POST /api/workorders/:id/complete
Mark work order complete. Body: `{ completionReport, maintenanceNotes, runningHoursAtCompletion, sparePartUsages: [{ sparePartId, quantity }] }`

### POST /api/workorders/:id/attachments
Upload attachments (multipart/form-data, files).

### DELETE /api/workorders/:id
Soft-delete work order.

---

## Maintenance History

### GET /api/maintenance-history
List maintenance history. Query: `?componentId=1&vesselId=1`

### POST /api/maintenance-history
Create history record.

---

## Spare Parts

### GET /api/spares
List spare parts. Query: `?vesselId=1&lowStock=true`

### GET /api/spares/:id
Get spare part by ID.

### POST /api/spares
Create spare part.

### PUT /api/spares/:id
Update spare part.

### POST /api/spares/:id/adjust
Adjust stock. Body: `{ quantity, type: 'in'|'out' }`

### DELETE /api/spares/:id
Soft-delete spare part.

### GET /api/suppliers
List suppliers.

---

## Dashboard

### GET /api/dashboard/analytics
Get dashboard analytics. Query: `?vesselId=1`

**Response:** `{ stats, upcoming, overdue, lowStock, recentWorkOrders, workOrderStatusDistribution, completionByMonth, vessels }`

### GET /api/dashboard/calendar
Get calendar events. Query: `?vesselId=1&start=...&end=...`

---

## Reports

### GET /api/reports
Get report data.

---

## Users

### GET /api/users
List users (Admin only).

### GET /api/users/roles
List roles for dropdown.

### GET /api/users/list
List users (id, name, email) for assign dropdowns.

### POST /api/users
Create user.

### PUT /api/users/:id
Update user.

### DELETE /api/users/:id
Deactivate user.

---

## Permissions

### GET /api/permissions
List permissions (Admin only).

### GET /api/permissions/roles/:roleId
Get permissions for a role.

---

## AI / Predictions

### GET /api/ai/predictions
Get equipment health predictions. Query: `?componentId=1&vesselId=1`

### GET /api/ai/sensor-data
Get sensor data.

### GET /api/ai/machine-health
Get machine health data. Query: `?componentId=1`

---

## Roles

| Code | Name |
|------|------|
| SUPER_ADMIN | Super Admin |
| ADMIN | Admin |
| FLEET_MANAGER | Fleet Manager |
| CHIEF_ENGINEER | Chief Engineer |
| DECK_OFFICER | Deck Officer |
| ELECTRICIAN | Electrician |
| TECHNICIAN | Technician |
| MANAGER | Manager |
| SUPERVISOR | Supervisor |
| WORKER | Worker |

## Permissions

| Code | Name |
|------|------|
| CREATE_WORK_ORDERS | Create Work Orders |
| COMPLETE_MAINTENANCE | Complete Maintenance |
| ADD_EQUIPMENT | Add Equipment |
| VIEW_REPORTS | View Reports |
| MANAGE_SPARE_PARTS | Manage Spare Parts |
| MANAGE_USERS | Manage Users |
| MANAGE_VESSELS | Manage Vessels |
| MANAGE_SCHEDULES | Manage Schedules |

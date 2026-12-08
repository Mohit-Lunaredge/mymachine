# MEKA Asset Management - Backend Setup

## Prerequisites

- **Node.js** (v18 or higher)
- **MySQL** (v5.7 or higher, or MariaDB)

## Quick Start

### 1. Configure Database

Copy the example env file and update your MySQL credentials:

```bash
cd server
copy .env.example .env
```

Edit `server/.env` and set:
- `DB_USER` - Your MySQL username (default: root)
- `DB_PASSWORD` - Your MySQL password
- `DB_NAME` - Database name (default: meka_asset_management)

### 2. Create Database and Tables

From the project root:

```bash
npm run db:setup
```

Or from the server folder:

```bash
cd server
npm run db:setup
```

This creates the database and all required tables.

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Run the Backend Server

From project root:

```bash
npm run server
```

Or from the server folder:

```bash
cd server
npm run dev
```

The API will be available at **http://localhost:5000**

### 5. Run the Frontend

In a separate terminal:

```bash
npm run dev
```

Frontend runs at **http://localhost:3000**

## API Endpoints

| Endpoint | Description |
|---------|-------------|
| `GET /api/health` | Health check |
| `GET /api/currency` | List currencies |
| `POST /api/currency` | Add currency |
| `GET /api/customers` | List customers |
| `POST /api/customers` | Add customer |
| `GET /api/companies` | List companies |
| `POST /api/companies` | Add company |
| `GET /api/vendors` | List vendors |
| `POST /api/vendors` | Add vendor |
| `GET /api/countries` | List countries |
| `GET /api/states` | List states |
| `GET /api/cities` | List cities |
| `GET /api/locations` | List locations |
| `GET /api/branches` | List branches |
| `GET /api/departments` | List departments |
| `GET /api/designations` | List designations |
| `GET /api/financial-years` | List financial years |
| `GET /api/account-headers` | List account headers |
| `GET /api/units` | List units |
| `GET /api/terms` | List terms |
| `GET /api/taxes` | List taxes |
| `GET /api/hsn-codes` | List HSN codes |
| `GET /api/categories` | List categories |
| `GET /api/products` | List products |
| `GET /api/asset-masters` | List asset masters |
| `GET /api/employees` | List employees |
| `GET /api/dashboard/summary` | Dashboard counts |

## Currency Rate Updates

- **Live rates**: When adding a currency, exchange rates are fetched automatically from free APIs.
- **Refresh Rates**: Use the "Refresh Rates" button to update all saved currencies with latest market values.
- **Daily auto-update**: Rates are automatically updated every day at **6:00 AM (Asia/Kolkata)**.

## Troubleshooting 500 Errors

If you see `500 Internal Server Error` on `/api/currency` or `/api/currency/live-rates`:

1. **Database errors** (e.g. "Database not available"):
   - Ensure MySQL is running
   - Run `npm run db:setup` to create the database and tables
   - Check `server/.env` – set `DB_PASSWORD` if your MySQL has a password

2. **Live rates errors** (e.g. "Could not fetch exchange rates"):
   - Check your internet connection
   - The free APIs may be temporarily unavailable – try again later

3. **Backend not running**: Ensure the backend is started with `npm run server` (runs on port 5000)

4. **Check backend logs**: The server console will show the actual error message (e.g. `[Currency] list error: ...`)

## Database Tables

The setup script creates tables for:
- **Organizations**: currency, financial_year, country, state, city, location, company, branch, department, designation, account_header
- **Master**: customer, vendor, general, unit, terms, tax, hsn_code, category, product, price_list, asset_parameter, asset_parameter_details, income_tax_act, company_act
- **People**: employee, attendance, leave_record, payroll
- **Assets**: asset_master, asset, asset_assign, asset_transfer, asset_return, asset_service
- **Trading**: hire_asset, asset_in, asset_out

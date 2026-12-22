# FLEETWISE — Online Bus Fleet Management Platform

FleetWise is a production-oriented, web-based Fleet Management System built for a private bus operator in Rajasthan, India, operating ~25 commercial buses (Ashok Leyland Viking, Tata Starbus, Eicher Skyline, BharatBenz).

The application faithfully preserves the approved visual identity and design tokens from `reference/fleetwise_bus_ops_v4_1_fixed.html` while delivering real server-side data access, atomic inventory deduction, odometer validation, recurring maintenance scheduling, and role-based access control.

---

## 1. Key Features & Implemented Modules

### 1. Dashboard Overview (`/`)
- Real database KPIs: Total fleet (25), Active buses (22), In service (3), KM recorded today, Diesel consumed, Operating income, Open work orders, Due within 7 days, Compliance alerts, Low-stock parts.
- 12-day distance & fuel usage bar chart with gradient bars and cyan secondary metrics.
- Fleet availability donut chart with live status segment ratios (On route, Available, Maintenance, Inactive).
- Priority compliance alerts and popular routes.
- Fleet status quick register with progress bar service indicators.

### 2. Bus & Vehicle Register (`/buses`)
- Full vehicle register: Registration number (e.g. `RJ-22-PA-1842`), model, odometer, service progress %, status, driver.
- Search by bus number, model, and route; filter by operating status.
- Vehicle profile drawer/modal displaying chassis, engine, RC, insurance, fitness, permit, and PUC validity.
- CSV / Excel export.

### 3. Route Master (`/routes`)
- **Important Business Rule Enforced**: Routes are **NOT** permanently assigned to buses. Buses operate different routes on different trips.
- Master list of routes: Route ID, route name (e.g. `FALNA - MOKALSAR`, `JODHPUR - SADRI`, `SADRI - JODHPUR`, `NANA - JODHPUR`), default timing, distance in KM.
- Auto-suggests distance & time in Daily Bus Transaction form, while allowing full per-trip manual override.
- Transfer to Excel and print-ready layouts.

### 4. Regular Bus Transaction / Daily Trip Entry (`/km`)
- Manual transaction form matching approved workflow:
  - Date, Bus selection, Driver selection, Conductor selection.
  - Route selection with auto-fill and manual adjustment of time & distance.
  - Previous and current odometer readings.
  - Automatic validation: Closing odometer must be $\ge$ Opening odometer.
  - Recalculates Actual KM ($End - Start$), DPKM ($KM / Litre$), and IPKM ($Income / KM$).
  - Diesel consumption (L) and Route income (₹).
  - Oil top-up tracking: category, oil type, available stock, quantity used.
  - **Atomic Stock Deduction**: Automatically decreases oil stock in the inventory ledger and logs a `StockMovement` record.
  - Safely updates the vehicle's latest odometer reading.
- Transaction register with filters, print view, and Excel export.

### 5. Maintenance Planner (`/maintenance`)
- Work order scheduling by date or odometer threshold (e.g. 50,000 km engine oil + filter interval).
- Operational workflow progression: `SCHEDULED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `COMPLETED`.
- Auto-recurring service scheduling: completing a service task automatically calculates the next due odometer ($Current + Repeat Interval$) and creates the next scheduled task.
- Work order cost tracking: labour, parts, and materials consumed.

### 6. Stores & Parts Inventory (`/inventory`)
- Real inventory ledger for lubricants, filters, brake linings, electricals, and tyres.
- SKU tracking, available balance, unit of measurement, supplier, and reorder levels.
- Low-stock warnings when inventory $\le$ minimum reorder threshold.
- Stock movements ledger recording receipts, issues, trip oil consumption, and adjustments with invoice numbers.

### 7. Drivers & Conductors Master (`/drivers`)
- Driver profiles with DL number, father's name, contact, joining date, and license expiry warnings.
- Conductor profiles with staff IDs.
- Safety and incident log tracking insurance claims.

### 8. Compliance Centre (`/compliance`)
- Monitors vehicle insurance policies, fitness certificates, state route permits, PUC certificates, road tax dues, and driver's licenses.
- Multi-tier filtering: Expiring in 30 days, Expiring in 7 days (Urgent), Overdue, and All documents.
- Action to acknowledge or renew certificates.

### 9. Income & Fleet Analytics (`/analytics`)
- Monthly running distance, total ticket income, average fuel efficiency (DPKM), and revenue per kilometre (IPKM).
- Performance indicators: Income per actual KM, Diesel per 100 KM, Maintenance cost per KM, and Average downtime.
- Trip-wise revenue audit table.

### 10. Reports & Documents Centre (`/reports`)
- One-click report generation for Bus Maintenance, Daily KM registers, IPKM Account summaries, Staff lists, Inventory movements, and Compliance expiries.
- Direct Excel (.xlsx) export and print-to-PDF layouts.

### 11. System Settings & Role Security (`/settings`)
- Configurable rules: Engine oil service interval (e.g. 50,000 km), reminder thresholds (30, 15, 7 days), low-stock alert behavior.
- Documented role matrix: `Admin`, `Fleet / Operations Manager`, `Maintenance & Stores Staff`.

---

## 2. Technology Stack

- **Framework**: Next.js 16 (App Router) with Turbopack & React 19.
- **Language**: TypeScript in strict mode.
- **Styling**: Tailwind CSS + Custom CSS Variables matching the approved design palette.
- **ORM & Database**: Prisma ORM with committed PostgreSQL / Neon migrations.
- **Session Auth**: JWT session cookies with `jose` and `bcryptjs` password hashing.
- **Export & Print**: `xlsx` (Excel & CSV) and `@media print` print styling.
- **Icons**: `lucide-react`.

---

## 3. Database Schema & Migrations

The schema is defined in `prisma/schema.prisma` with production migrations committed in `prisma/migrations/20261018000000_init/migration.sql`.

Key Models:
- `User`: Admin and staff authentication records.
- `Bus`: Vehicle master with 25 buses, chassis/engine numbers, odometer, and compliance dates.
- `Driver`: Driver personal and commercial license details.
- `Conductor`: Conductor master records.
- `Route`: Independent route definitions with standard distances and timings.
- `TripTransaction`: Daily trip records with fuel, odometer, revenue, and oil top-up.
- `MaintenanceTask`: Service tasks, work orders, priorities, costs, and recurring intervals.
- `InventoryItem`: Spare parts and lubricants catalogue.
- `StockMovement`: Immutable stock ledger tracking receipts, issues, and adjustments.
- `ComplianceRecord`: Expiry reminder tracking.
- `SystemSetting`: Global configurable rules.
- `AuditLog`: User attribution and operational history.

---

## 4. Local Setup Instructions

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm 9+

### Step-by-Step

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

3. **Generate Prisma client**:
   ```bash
   npx prisma generate
   ```

4. **Run automated workflow tests**:
   ```bash
   npm test
   ```
   *Verifies 20 automated assertions covering authorization, calculations, odometer validations, and inventory deductions.*

5. **Start development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

6. **Login Credentials**:
   - Username: `admin`
   - Password: `admin123` (or `demo123`)
   - Role dropdown: Choose `Admin`, `Fleet / Operations Manager`, or `Maintenance & Stores Staff`.

---

## 5. Production Deployment (Vercel + Neon PostgreSQL)

1. **Create Neon Database**:
   - Provision a PostgreSQL database on [Neon](https://neon.tech).
   - Copy the connection string (with `?sslmode=require`).

2. **Set Environment Variables on Vercel**:
   - `DATABASE_URL`: Your Neon PostgreSQL connection string.
   - `JWT_SECRET`: A secure 32+ character random secret (`openssl rand -base64 32`).
   - `NODE_ENV`: `production`.

3. **Apply Database Migrations**:
   Run the committed migration against your Neon database:
   ```bash
   npx prisma migrate deploy
   ```

4. **Build & Deploy**:
   Vercel will run `npm run build` which produces the optimized Next.js App Router bundle.

-- FleetWise PostgreSQL Migration: Initial Schema
-- Suitable for Neon and PostgreSQL 14+

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'OPERATIONS_MANAGER', 'MAINTENANCE_STAFF');
CREATE TYPE "BusStatus" AS ENUM ('AVAILABLE', 'ON_ROUTE', 'MAINTENANCE', 'INACTIVE');
CREATE TYPE "DriverStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'ON_LEAVE');
CREATE TYPE "ConductorStatus" AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE "RouteStatus" AS ENUM ('ACTIVE', 'INACTIVE');
CREATE TYPE "MaintenanceStatus" AS ENUM ('SCHEDULED', 'ASSIGNED', 'IN_PROGRESS', 'AWAITING_PARTS', 'COMPLETED');
CREATE TYPE "MaintenancePriority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');
CREATE TYPE "StockCategory" AS ENUM ('LUBRICANTS', 'FILTERS', 'BRAKES', 'ELECTRICAL', 'TYRES', 'OTHER');
CREATE TYPE "MovementType" AS ENUM ('PURCHASE_RECEIPT', 'ISSUE_MAINTENANCE', 'ISSUE_TRIP_OIL', 'ADJUSTMENT');
CREATE TYPE "ComplianceDocType" AS ENUM ('INSURANCE', 'FITNESS', 'PERMIT', 'PUC', 'ROAD_TAX', 'DRIVING_LICENCE');

-- CreateTable User
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'OPERATIONS_MANAGER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable Bus
CREATE TABLE "Bus" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "busNumber" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "registrationDate" TIMESTAMP(3),
    "ownerName" TEXT DEFAULT 'Fleet Operator',
    "rcNumber" TEXT,
    "chassisNumber" TEXT,
    "engineNumber" TEXT,
    "insuranceProvider" TEXT,
    "insurancePolicyNo" TEXT,
    "insuranceExpiry" TIMESTAMP(3),
    "fitnessExpiry" TIMESTAMP(3),
    "permitNumber" TEXT,
    "permitExpiry" TIMESTAMP(3),
    "pucExpiry" TIMESTAMP(3),
    "roadTaxStatus" TEXT DEFAULT 'PAID',
    "roadTaxDueDate" TIMESTAMP(3),
    "currentOdometer" INTEGER NOT NULL DEFAULT 0,
    "status" "BusStatus" NOT NULL DEFAULT 'AVAILABLE',
    "servicePercentage" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable Driver
CREATE TABLE "Driver" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "driverCode" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "fatherName" TEXT,
    "contactNumber" TEXT,
    "address" TEXT,
    "joiningDate" TIMESTAMP(3),
    "dlNumber" TEXT NOT NULL,
    "dlExpiry" TIMESTAMP(3),
    "status" "DriverStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable Conductor
CREATE TABLE "Conductor" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "conductorCode" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "fatherName" TEXT,
    "contactNumber" TEXT,
    "address" TEXT,
    "joiningDate" TIMESTAMP(3),
    "status" "ConductorStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable Route
CREATE TABLE "Route" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "routeCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "defaultTime" TEXT,
    "distanceKm" DOUBLE PRECISION NOT NULL,
    "status" "RouteStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable TripTransaction
CREATE TABLE "TripTransaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "transactionNo" TEXT NOT NULL,
    "tripDate" TIMESTAMP(3) NOT NULL,
    "busId" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "conductorId" TEXT,
    "routeId" TEXT,
    "routeName" TEXT NOT NULL,
    "routeTime" TEXT,
    "routeKm" DOUBLE PRECISION,
    "startOdometer" INTEGER NOT NULL,
    "endOdometer" INTEGER NOT NULL,
    "actualKm" INTEGER NOT NULL,
    "dieselLitres" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "routeIncome" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dpkm" DOUBLE PRECISION,
    "ipkm" DOUBLE PRECISION,
    "oilCategory" TEXT,
    "oilType" TEXT,
    "oilAvailableStock" DOUBLE PRECISION DEFAULT 0,
    "oilQuantityUsed" DOUBLE PRECISION DEFAULT 0,
    "notes" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TripTransaction_busId_fkey" FOREIGN KEY ("busId") REFERENCES "Bus" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TripTransaction_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "TripTransaction_conductorId_fkey" FOREIGN KEY ("conductorId") REFERENCES "Conductor" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "TripTransaction_routeId_fkey" FOREIGN KEY ("routeId") REFERENCES "Route" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "TripTransaction_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable MaintenanceTask
CREATE TABLE "MaintenanceTask" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taskNo" TEXT,
    "busId" TEXT NOT NULL,
    "taskTitle" TEXT NOT NULL,
    "priority" "MaintenancePriority" NOT NULL DEFAULT 'NORMAL',
    "status" "MaintenanceStatus" NOT NULL DEFAULT 'SCHEDULED',
    "dueDate" TIMESTAMP(3),
    "dueOdometer" INTEGER,
    "repeatIntervalKm" INTEGER DEFAULT 50000,
    "repeatIntervalDays" INTEGER,
    "assignedTo" TEXT,
    "partsRequired" TEXT,
    "labourCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "partsCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "otherExpenses" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "completedDate" TIMESTAMP(3),
    "completedOdometer" INTEGER,
    "serviceNotes" TEXT,
    "createdById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MaintenanceTask_busId_fkey" FOREIGN KEY ("busId") REFERENCES "Bus" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MaintenanceTask_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable InventoryItem
CREATE TABLE "InventoryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "StockCategory" NOT NULL DEFAULT 'OTHER',
    "specification" TEXT,
    "unit" TEXT NOT NULL DEFAULT 'L',
    "currentStock" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "minStockLevel" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "unitCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "supplier" TEXT,
    "location" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable StockMovement
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "itemId" TEXT NOT NULL,
    "type" "MovementType" NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "balanceAfter" DOUBLE PRECISION NOT NULL,
    "referenceType" TEXT,
    "referenceId" TEXT,
    "invoiceNo" TEXT,
    "notes" TEXT,
    "tripId" TEXT,
    "maintenanceId" TEXT,
    "performedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StockMovement_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "InventoryItem" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "StockMovement_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "TripTransaction" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "StockMovement_maintenanceId_fkey" FOREIGN KEY ("maintenanceId") REFERENCES "MaintenanceTask" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "StockMovement_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable ComplianceRecord
CREATE TABLE "ComplianceRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "busId" TEXT,
    "driverId" TEXT,
    "documentType" "ComplianceDocType" NOT NULL,
    "documentNumber" TEXT,
    "issuedDate" TIMESTAMP(3),
    "expiryDate" TIMESTAMP(3) NOT NULL,
    "reminderDays" INTEGER NOT NULL DEFAULT 30,
    "status" TEXT NOT NULL DEFAULT 'VALID',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ComplianceRecord_busId_fkey" FOREIGN KEY ("busId") REFERENCES "Bus" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ComplianceRecord_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "Driver" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable SystemSetting
CREATE TABLE "SystemSetting" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL
);

-- CreateTable AuditLog
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "details" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- Unique constraints & indexes
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_username_idx" ON "User"("username");
CREATE INDEX "User_role_idx" ON "User"("role");

CREATE UNIQUE INDEX "Bus_busNumber_key" ON "Bus"("busNumber");
CREATE INDEX "Bus_busNumber_idx" ON "Bus"("busNumber");
CREATE INDEX "Bus_status_idx" ON "Bus"("status");

CREATE UNIQUE INDEX "Driver_driverCode_key" ON "Driver"("driverCode");
CREATE INDEX "Driver_driverCode_idx" ON "Driver"("driverCode");
CREATE INDEX "Driver_dlNumber_idx" ON "Driver"("dlNumber");
CREATE INDEX "Driver_status_idx" ON "Driver"("status");

CREATE UNIQUE INDEX "Conductor_conductorCode_key" ON "Conductor"("conductorCode");
CREATE INDEX "Conductor_conductorCode_idx" ON "Conductor"("conductorCode");
CREATE INDEX "Conductor_status_idx" ON "Conductor"("status");

CREATE UNIQUE INDEX "Route_routeCode_key" ON "Route"("routeCode");
CREATE INDEX "Route_routeCode_idx" ON "Route"("routeCode");
CREATE INDEX "Route_name_idx" ON "Route"("name");

CREATE UNIQUE INDEX "TripTransaction_transactionNo_key" ON "TripTransaction"("transactionNo");
CREATE INDEX "TripTransaction_transactionNo_idx" ON "TripTransaction"("transactionNo");
CREATE INDEX "TripTransaction_tripDate_idx" ON "TripTransaction"("tripDate");
CREATE INDEX "TripTransaction_busId_idx" ON "TripTransaction"("busId");
CREATE INDEX "TripTransaction_driverId_idx" ON "TripTransaction"("driverId");

CREATE INDEX "MaintenanceTask_busId_idx" ON "MaintenanceTask"("busId");
CREATE INDEX "MaintenanceTask_status_idx" ON "MaintenanceTask"("status");
CREATE INDEX "MaintenanceTask_dueDate_idx" ON "MaintenanceTask"("dueDate");

CREATE UNIQUE INDEX "InventoryItem_sku_key" ON "InventoryItem"("sku");
CREATE INDEX "InventoryItem_sku_idx" ON "InventoryItem"("sku");
CREATE INDEX "InventoryItem_category_idx" ON "InventoryItem"("category");

CREATE INDEX "StockMovement_itemId_idx" ON "StockMovement"("itemId");
CREATE INDEX "StockMovement_type_idx" ON "StockMovement"("type");
CREATE INDEX "StockMovement_createdAt_idx" ON "StockMovement"("createdAt");

CREATE INDEX "ComplianceRecord_busId_idx" ON "ComplianceRecord"("busId");
CREATE INDEX "ComplianceRecord_driverId_idx" ON "ComplianceRecord"("driverId");
CREATE INDEX "ComplianceRecord_expiryDate_idx" ON "ComplianceRecord"("expiryDate");

CREATE UNIQUE INDEX "SystemSetting_key_key" ON "SystemSetting"("key");
CREATE INDEX "SystemSetting_key_idx" ON "SystemSetting"("key");

CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");
CREATE INDEX "AuditLog_entityType_idx" ON "AuditLog"("entityType");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

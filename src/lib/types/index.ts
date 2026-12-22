// Core Type Definitions for FleetWise

export type UserRole = "ADMIN" | "OPERATIONS_MANAGER" | "MAINTENANCE_STAFF";

export interface SessionUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export type BusStatusType = "AVAILABLE" | "ON_ROUTE" | "MAINTENANCE" | "INACTIVE";

export interface BusRecord {
  id: string;
  busNumber: string; // e.g. RJ-22-PA-1842
  model: string;     // e.g. Ashok Leyland Viking, Tata Starbus
  registrationDate?: string;
  ownerName?: string;
  rcNumber?: string;
  chassisNumber?: string;
  engineNumber?: string;
  insuranceProvider?: string;
  insurancePolicyNo?: string;
  insuranceExpiry?: string;
  fitnessExpiry?: string;
  permitNumber?: string;
  permitExpiry?: string;
  pucExpiry?: string;
  roadTaxStatus?: string;
  roadTaxDueDate?: string;
  currentOdometer: number;
  status: BusStatusType;
  servicePercentage: number;
  notes?: string;
  assignedDriver?: string;
  usualRoute?: string;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DriverRecord {
  id: string;
  driverCode: string; // e.g. DRV-014
  fullName: string;
  fatherName?: string;
  contactNumber?: string;
  address?: string;
  joiningDate?: string;
  dlNumber: string;
  dlExpiry?: string;
  status: "ACTIVE" | "INACTIVE" | "ON_LEAVE";
  assignedBus?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConductorRecord {
  id: string;
  conductorCode: string; // e.g. CON-004
  fullName: string;
  fatherName?: string;
  contactNumber?: string;
  address?: string;
  joiningDate?: string;
  status: "ACTIVE" | "INACTIVE";
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RouteRecord {
  id: string;
  routeCode: string; // e.g. 100, 101, R-01
  name: string;      // e.g. FALNA - MOKALSAR
  defaultTime?: string;
  distanceKm: number;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
}

export interface TripTransactionRecord {
  id: string;
  transactionNo: string; // e.g. TRX-20261013-0001
  tripDate: string;
  busId: string;
  busNumber: string;
  driverId: string;
  driverName: string;
  conductorId?: string;
  conductorName?: string;
  routeId?: string;
  routeName: string;
  routeTime?: string;
  routeKm?: number;
  startOdometer: number;
  endOdometer: number;
  actualKm: number;
  dieselLitres: number;
  routeIncome: number;
  dpkm: number; // km / L
  ipkm: number; // ₹ / km
  oilCategory?: string; // NO, Engine oil, Gear oil, Other
  oilType?: string;     // NO, 15W-40, 20W-40, Other
  oilAvailableStock?: number;
  oilQuantityUsed?: number;
  notes?: string;
  createdById?: string;
  createdAt: string;
  updatedAt: string;
}

export type MaintenanceStatusType = "SCHEDULED" | "ASSIGNED" | "IN_PROGRESS" | "AWAITING_PARTS" | "COMPLETED";
export type MaintenancePriorityType = "LOW" | "NORMAL" | "HIGH" | "URGENT";

export interface MaintenanceTaskRecord {
  id: string;
  taskNo?: string;
  busId: string;
  busNumber: string;
  taskTitle: string;
  priority: MaintenancePriorityType;
  status: MaintenanceStatusType;
  dueDate?: string;
  dueOdometer?: number;
  repeatIntervalKm?: number;
  assignedTo?: string;
  partsRequired?: string;
  labourCost: number;
  partsCost: number;
  otherExpenses: number;
  completedDate?: string;
  completedOdometer?: number;
  serviceNotes?: string;
  createdById?: string;
  createdAt: string;
  updatedAt: string;
}

export type StockCategoryType = "LUBRICANTS" | "FILTERS" | "BRAKES" | "ELECTRICAL" | "TYRES" | "OTHER";

export interface InventoryItemRecord {
  id: string;
  sku: string; // e.g. PRT-001
  name: string;
  category: StockCategoryType;
  specification?: string;
  unit: string; // L, pcs, sets, kg
  currentStock: number;
  minStockLevel: number;
  unitCost: number;
  supplier?: string;
  location?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovementRecord {
  id: string;
  itemId: string;
  itemName: string;
  itemSku: string;
  type: "PURCHASE_RECEIPT" | "ISSUE_MAINTENANCE" | "ISSUE_TRIP_OIL" | "ADJUSTMENT";
  quantity: number;
  balanceAfter: number;
  referenceType?: string;
  referenceId?: string;
  invoiceNo?: string;
  notes?: string;
  createdAt: string;
}

export interface ComplianceRecordItem {
  id: string;
  entityName: string; // e.g. "RJ-22-PA-1176" or "DRV-008 · Ramesh Kumar"
  documentType: "INSURANCE" | "FITNESS" | "PERMIT" | "PUC" | "ROAD_TAX" | "DRIVING_LICENCE";
  documentNumber?: string;
  expiryDate: string;
  daysRemaining: number;
  priority: "Urgent" | "Upcoming" | "Overdue";
  status: "VALID" | "EXPIRING_SOON" | "EXPIRED";
  notes?: string;
  isNoted?: boolean;
}

export interface IncidentRecord {
  id: string;
  vehicleNumber: string;
  driverName: string;
  incidentDate: string;
  description: string;
  claimStatus: "PENDING_REVIEW" | "CLAIM_SUBMITTED" | "APPROVED" | "CLOSED";
  estimatedCost: number;
  notes?: string;
  createdAt: string;
}

export interface SystemSettingsConfig {
  engineOilIntervalKm: number;
  serviceReminderKm: number;
  insuranceReminderDays: number;
  fitnessReminderDays: number;
  permitReminderDays: number;
  licenceReminderDays: number;
  lowStockRule: "AT_OR_BELOW" | "BELOW_ONLY";
  ipkmFormula: "GROSS_OVER_KM" | "NET_OVER_KM";
}

import fs from "fs";
import os from "os";
import path from "path";
import {
  BusRecord,
  DriverRecord,
  ConductorRecord,
  RouteRecord,
  TripTransactionRecord,
  MaintenanceTaskRecord,
  InventoryItemRecord,
  StockMovementRecord,
  StockCategoryType,
  ComplianceRecordItem,
  IncidentRecord,
  SystemSettingsConfig,
  SessionUser,
} from "@/lib/types";
import { calculateDpkm, calculateIpkm } from "@/lib/utils/formatters";

/**
 * FLEETWISE LOCAL DEVELOPMENT DATA REPOSITORY
 * 
 * Provides local persistent data storage in `.data/fleetwise_db.json`
 * for testing and demonstration prior to Neon PostgreSQL cloud provisioning.
 * 
 * In production, this layer switches to Prisma ORM connected to Neon PostgreSQL.
 */

const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "fleetwise-data")
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "fleetwise_db.json");

interface FleetwiseDatabase {
  users: Array<{
    id: string;
    username: string;
    email: string;
    fullName: string;
    role: "ADMIN" | "OPERATIONS_MANAGER" | "MAINTENANCE_STAFF";
    passwordHash: string;
  }>;
  buses: BusRecord[];
  drivers: DriverRecord[];
  conductors: ConductorRecord[];
  routes: RouteRecord[];
  trips: TripTransactionRecord[];
  maintenance: MaintenanceTaskRecord[];
  inventory: InventoryItemRecord[];
  movements: StockMovementRecord[];
  compliance: ComplianceRecordItem[];
  incidents: IncidentRecord[];
  settings: SystemSettingsConfig;
  auditLogs: Array<{
    id: string;
    userId?: string;
    userName?: string;
    action: string;
    entityType: string;
    entityId?: string;
    details?: string;
    timestamp: string;
  }>;
}

function getInitialSeedData(): FleetwiseDatabase {
  const buses: BusRecord[] = [
    {
      id: "bus-1",
      busNumber: "RJ-22-PA-1842",
      model: "Ashok Leyland Viking",
      registrationDate: "2021-04-12",
      ownerName: "Marwar Fleet Lines",
      rcNumber: "RJ22/2021/004812",
      chassisNumber: "MB1BAXF41LE829141",
      engineNumber: "ALV4D184209",
      insuranceProvider: "United India Insurance",
      insurancePolicyNo: "UI-88492019-22",
      insuranceExpiry: "2026-11-14",
      fitnessExpiry: "2026-12-02",
      permitNumber: "RAJ/STAGE/2021/814",
      permitExpiry: "2027-04-10",
      pucExpiry: "2026-12-15",
      roadTaxStatus: "PAID",
      roadTaxDueDate: "2027-03-31",
      currentOdometer: 184260,
      status: "ON_ROUTE",
      servicePercentage: 76,
      assignedDriver: "Mahendra Singh",
      usualRoute: "FALNA - JODHPUR",
      isArchived: false,
      notes: "Maintained in Jodhpur depot workshop.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T09:00:00Z",
    },
    {
      id: "bus-2",
      busNumber: "RJ-22-PA-2091",
      model: "Tata Starbus Ultra",
      registrationDate: "2020-08-19",
      ownerName: "Marwar Fleet Lines",
      rcNumber: "RJ22/2020/003189",
      chassisNumber: "MAT624008K3B10482",
      engineNumber: "TT3L882091",
      insuranceProvider: "National Insurance Co.",
      insurancePolicyNo: "NIC-4401928-09",
      insuranceExpiry: "2026-10-28",
      fitnessExpiry: "2026-11-20",
      permitNumber: "RAJ/STAGE/2020/612",
      permitExpiry: "2026-12-31",
      pucExpiry: "2026-11-05",
      roadTaxStatus: "PAID",
      roadTaxDueDate: "2027-03-31",
      currentOdometer: 226810,
      status: "MAINTENANCE",
      servicePercentage: 92,
      assignedDriver: "Ramesh Kumar",
      usualRoute: "FALNA - MOKALSAR",
      isArchived: false,
      notes: "In workshop for engine oil change & filter replacement.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T08:30:00Z",
    },
    {
      id: "bus-3",
      busNumber: "RJ-22-PA-1176",
      model: "Ashok Leyland 12M",
      registrationDate: "2021-11-04",
      ownerName: "Marwar Fleet Lines",
      rcNumber: "RJ22/2021/005520",
      chassisNumber: "MB1BAXF41LE829984",
      engineNumber: "ALV4D117622",
      insuranceProvider: "The New India Assurance",
      insurancePolicyNo: "NIA-9920148-11",
      insuranceExpiry: "2026-12-17",
      fitnessExpiry: "2026-10-25",
      permitNumber: "RAJ/STAGE/2021/994",
      permitExpiry: "2027-06-30",
      pucExpiry: "2026-10-30",
      roadTaxStatus: "PAID",
      roadTaxDueDate: "2027-03-31",
      currentOdometer: 198540,
      status: "ON_ROUTE",
      servicePercentage: 34,
      assignedDriver: "Suresh Lal",
      usualRoute: "SADRI - JODHPUR",
      isArchived: false,
      notes: "Fitness renewal inspection scheduled next week.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T09:15:00Z",
    },
    {
      id: "bus-4",
      busNumber: "RJ-22-PA-3214",
      model: "Eicher Skyline Pro",
      registrationDate: "2022-03-15",
      ownerName: "Marwar Fleet Lines",
      rcNumber: "RJ22/2022/001142",
      chassisNumber: "MC2BAX421EK902148",
      engineNumber: "ECH4E321401",
      insuranceProvider: "United India Insurance",
      insurancePolicyNo: "UI-7719208-32",
      insuranceExpiry: "2027-01-11",
      fitnessExpiry: "2027-02-08",
      permitNumber: "RAJ/STAGE/2022/104",
      permitExpiry: "2026-11-03",
      pucExpiry: "2027-01-15",
      roadTaxStatus: "PAID",
      roadTaxDueDate: "2027-03-31",
      currentOdometer: 142300,
      status: "AVAILABLE",
      servicePercentage: 58,
      assignedDriver: "Bhanwar Singh",
      usualRoute: "FALNA - JODHPUR",
      isArchived: false,
      notes: "Standby vehicle available at Pali stand.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T07:00:00Z",
    },
    {
      id: "bus-5",
      busNumber: "RJ-22-PA-0783",
      model: "Tata Starbus 36 Seater",
      registrationDate: "2019-12-10",
      ownerName: "Marwar Fleet Lines",
      rcNumber: "RJ22/2019/008819",
      chassisNumber: "MAT624008K3B09912",
      engineNumber: "TT3L078310",
      insuranceProvider: "ICICI Lombard",
      insurancePolicyNo: "IC-8812049-07",
      insuranceExpiry: "2026-10-21",
      fitnessExpiry: "2026-11-18",
      permitNumber: "RAJ/STAGE/2019/402",
      permitExpiry: "2026-12-15",
      pucExpiry: "2026-11-10",
      roadTaxStatus: "PAID",
      roadTaxDueDate: "2027-03-31",
      currentOdometer: 287120,
      status: "ON_ROUTE",
      servicePercentage: 88,
      assignedDriver: "Kishan Ram",
      usualRoute: "SADRI - MOKALSAR",
      isArchived: false,
      notes: "Insurance renewal paperwork in progress.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T09:30:00Z",
    },
    ...Array.from({ length: 20 }).map((_, idx) => {
      const busIdNum = 1000 + (idx + 6) * 117;
      const busNo = `RJ-22-PA-${String(busIdNum).slice(0, 4)}`;
      const models = ["Ashok Leyland Viking", "Tata Starbus Ultra", "Eicher Skyline", "BharatBenz 1017"];
      const statuses: Array<"AVAILABLE" | "ON_ROUTE" | "MAINTENANCE" | "INACTIVE"> = [
        "ON_ROUTE", "ON_ROUTE", "AVAILABLE", "ON_ROUTE", "MAINTENANCE"
      ];
      return {
        id: `bus-${idx + 6}`,
        busNumber: busNo,
        model: models[idx % models.length],
        registrationDate: `2021-0${(idx % 8) + 1}-15`,
        ownerName: "Marwar Fleet Lines",
        rcNumber: `RJ22/2021/00${7000 + idx}`,
        chassisNumber: `MB1BAXF41LE8${90000 + idx}`,
        engineNumber: `ALV4D${8000 + idx}`,
        insuranceProvider: "National Insurance Co.",
        insurancePolicyNo: `NIC-2026-${idx + 100}`,
        insuranceExpiry: `2027-0${(idx % 9) + 1}-20`,
        fitnessExpiry: `2027-0${(idx % 9) + 2}-15`,
        permitNumber: `RAJ/STAGE/2021/${500 + idx}`,
        permitExpiry: `2027-10-10`,
        pucExpiry: `2027-02-15`,
        roadTaxStatus: "PAID",
        roadTaxDueDate: "2027-03-31",
        currentOdometer: 110000 + idx * 8450,
        status: statuses[idx % statuses.length],
        servicePercentage: ((idx * 17) % 85) + 10,
        assignedDriver: `Driver ${idx + 6}`,
        usualRoute: "FALNA - MOKALSAR",
        isArchived: false,
        notes: "Regular route vehicle.",
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-10-13T06:00:00Z",
      };
    }),
  ];

  const drivers: DriverRecord[] = [
    {
      id: "drv-1",
      driverCode: "DRV-014",
      fullName: "Mahendra Singh",
      fatherName: "Bhanwar Singh",
      contactNumber: "9829012345",
      address: "Village Sanderao, Tehsil Desuri, Dist. Pali, Rajasthan",
      joiningDate: "2019-06-01",
      dlNumber: "RJ1420160012345",
      dlExpiry: "2026-11-02",
      status: "ACTIVE",
      assignedBus: "RJ-22-PA-1842",
      notes: "Senior driver. Clean record.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "drv-2",
      driverCode: "DRV-008",
      fullName: "Ramesh Kumar",
      fatherName: "Mohan Lal",
      contactNumber: "9414054321",
      address: "Sadri Road, Falna, Dist. Pali, Rajasthan",
      joiningDate: "2020-02-15",
      dlNumber: "RJ1420180045122",
      dlExpiry: "2026-10-25",
      status: "ACTIVE",
      assignedBus: "RJ-22-PA-2091",
      notes: "Licence renewal application submitted to Pali RTO.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "drv-3",
      driverCode: "DRV-021",
      fullName: "Suresh Lal",
      fatherName: "Gopal Ram",
      contactNumber: "9785088211",
      address: "Subhash Nagar, Bali, Dist. Pali, Rajasthan",
      joiningDate: "2021-08-10",
      dlNumber: "RJ1420190022710",
      dlExpiry: "2027-03-14",
      status: "ACTIVE",
      assignedBus: "RJ-22-PA-1176",
      notes: "Specialized in hilly ghat routes (Sadri-Ranakpur).",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "drv-4",
      driverCode: "DRV-019",
      fullName: "Bhanwar Singh",
      fatherName: "Tej Singh",
      contactNumber: "9610022998",
      address: "Mokalsar Bus Stand, Dist. Barmer / Pali, Rajasthan",
      joiningDate: "2022-01-12",
      dlNumber: "RJ1420200088912",
      dlExpiry: "2027-06-20",
      status: "ACTIVE",
      assignedBus: "RJ-22-PA-3214",
      notes: "Experienced commercial heavy vehicle driver.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "drv-5",
      driverCode: "DRV-032",
      fullName: "Kishan Ram",
      fatherName: "Ramchandra",
      contactNumber: "9829933441",
      address: "Pali City, Mandia Road, Rajasthan",
      joiningDate: "2018-11-20",
      dlNumber: "RJ1420150033190",
      dlExpiry: "2027-01-10",
      status: "ACTIVE",
      assignedBus: "RJ-22-PA-0783",
      notes: "Senior driver for long-distance routes.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
  ];

  const conductors: ConductorRecord[] = [
    {
      id: "con-1",
      conductorCode: "CON-004",
      fullName: "Raju Ram",
      fatherName: "Mangi Lal",
      contactNumber: "9828011223",
      address: "Falna, Pali",
      joiningDate: "2020-03-01",
      status: "ACTIVE",
      notes: "Experienced conductor, accurate cash reconciliations.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "con-2",
      conductorCode: "CON-007",
      fullName: "Mohan Lal",
      fatherName: "Shanti Lal",
      contactNumber: "9414233445",
      address: "Sadri, Pali",
      joiningDate: "2021-01-15",
      status: "ACTIVE",
      notes: "Handles daily route ticket machine & cash collection.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "con-3",
      conductorCode: "CON-012",
      fullName: "Pukhraj",
      fatherName: "Kheta Ram",
      contactNumber: "9785122334",
      address: "Bali, Pali",
      joiningDate: "2021-11-10",
      status: "ACTIVE",
      notes: "Punctual and reliable.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "con-4",
      conductorCode: "CON-018",
      fullName: "Dinesh Choudhary",
      fatherName: "Bhera Ram",
      contactNumber: "9610199887",
      address: "Jodhpur Road, Pali",
      joiningDate: "2022-05-18",
      status: "ACTIVE",
      notes: "Route collection specialist.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
  ];

  const routes: RouteRecord[] = [
    { id: "rt-100", routeCode: "100", name: "FALNA - MOKALSAR", defaultTime: "07:30 AM", distanceKm: 280, status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-10-13T00:00:00Z" },
    { id: "rt-101", routeCode: "101", name: "JODHPUR - SADRI", defaultTime: "08:40 AM", distanceKm: 350, status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-10-13T00:00:00Z" },
    { id: "rt-102", routeCode: "102", name: "SADRI - JODHPUR", defaultTime: "07:10 AM", distanceKm: 350, status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-10-13T00:00:00Z" },
    { id: "rt-103", routeCode: "103", name: "NANA - JODHPUR", defaultTime: "06:30 AM", distanceKm: 420, status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-10-13T00:00:00Z" },
    { id: "rt-104", routeCode: "104", name: "FALNA - JODHPUR", defaultTime: "06:15 AM", distanceKm: 370, status: "ACTIVE", createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-10-13T00:00:00Z" },
  ];

  const trips: TripTransactionRecord[] = [
    {
      id: "trip-1",
      transactionNo: "TRX-20261013-0001",
      tripDate: "2026-10-13",
      busId: "bus-1",
      busNumber: "RJ-22-PA-1842",
      driverId: "drv-1",
      driverName: "Mahendra Singh",
      conductorId: "con-1",
      conductorName: "Raju Ram",
      routeId: "rt-104",
      routeName: "FALNA - JODHPUR",
      routeTime: "06:15 AM",
      routeKm: 370,
      startOdometer: 184110,
      endOdometer: 184260,
      actualKm: 150,
      dieselLitres: 42,
      routeIncome: 18700,
      dpkm: 3.57,
      ipkm: 124.67,
      oilCategory: "NO",
      oilType: "NO",
      oilAvailableStock: 68,
      oilQuantityUsed: 0,
      notes: "On-time arrival, smooth run.",
      createdAt: "2026-10-13T08:45:00Z",
      updatedAt: "2026-10-13T08:45:00Z",
    },
    {
      id: "trip-2",
      transactionNo: "TRX-20261013-0002",
      tripDate: "2026-10-13",
      busId: "bus-3",
      busNumber: "RJ-22-PA-1176",
      driverId: "drv-3",
      driverName: "Suresh Lal",
      conductorId: "con-2",
      conductorName: "Mohan Lal",
      routeId: "rt-102",
      routeName: "SADRI - JODHPUR",
      routeTime: "07:10 AM",
      routeKm: 350,
      startOdometer: 198420,
      endOdometer: 198540,
      actualKm: 120,
      dieselLitres: 36,
      routeIncome: 15200,
      dpkm: 3.33,
      ipkm: 126.67,
      oilCategory: "NO",
      oilType: "NO",
      oilAvailableStock: 68,
      oilQuantityUsed: 0,
      notes: "Morning shift passengers full.",
      createdAt: "2026-10-13T09:20:00Z",
      updatedAt: "2026-10-13T09:20:00Z",
    },
  ];

  const maintenance: MaintenanceTaskRecord[] = [
    {
      id: "maint-1",
      taskNo: "WO-2026-001",
      busId: "bus-2",
      busNumber: "RJ-22-PA-2091",
      taskTitle: "Engine oil + filters",
      priority: "HIGH",
      status: "SCHEDULED",
      dueDate: "2026-10-15",
      dueOdometer: 227000,
      repeatIntervalKm: 50000,
      assignedTo: "Mistri Kailash (Jodhpur Workshop)",
      partsRequired: "Oil filter × 2, Engine oil × 20L",
      labourCost: 1500,
      partsCost: 6800,
      otherExpenses: 200,
      serviceNotes: "Approaching 50,000 km oil service threshold.",
      createdAt: "2026-10-10T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
  ];

  const inventory: InventoryItemRecord[] = [
    {
      id: "inv-1",
      sku: "PRT-001",
      name: "Engine Oil 15W-40",
      category: "LUBRICANTS",
      specification: "API CI-4 Plus (Commercial Heavy)",
      unit: "L",
      currentStock: 68,
      minStockLevel: 40,
      unitCost: 310,
      supplier: "Marwar Auto Parts, Jodhpur",
      location: "Stores Bay L-01",
      notes: "Primary lubricant for Ashok Leyland & Tata buses.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "inv-2",
      sku: "PRT-014",
      name: "Oil Filter - Leyland",
      category: "FILTERS",
      specification: "Spin-on Heavy Duty",
      unit: "pcs",
      currentStock: 12,
      minStockLevel: 15,
      unitCost: 420,
      supplier: "Rajasthan Spares, Pali",
      location: "Rack F-02",
      notes: "Below reorder threshold. Reorder 30 pcs.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "inv-3",
      sku: "PRT-022",
      name: "Air Filter - Tata",
      category: "FILTERS",
      specification: "Heavy Duty Radial Seal",
      unit: "pcs",
      currentStock: 24,
      minStockLevel: 10,
      unitCost: 1150,
      supplier: "Rajasthan Spares, Pali",
      location: "Rack F-04",
      notes: "Stock sufficient.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
    {
      id: "inv-4",
      sku: "PRT-031",
      name: "Brake Lining Set",
      category: "BRAKES",
      specification: "Rear & Front Axle Set",
      unit: "sets",
      currentStock: 4,
      minStockLevel: 6,
      unitCost: 3800,
      supplier: "Jodhpur Commercial Parts",
      location: "Bay B-01",
      notes: "Critical safety spare. Reorder placed.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-10-13T00:00:00Z",
    },
  ];

  const movements: StockMovementRecord[] = [
    {
      id: "mov-1",
      itemId: "inv-1",
      itemName: "Engine Oil 15W-40",
      itemSku: "PRT-001",
      type: "PURCHASE_RECEIPT",
      quantity: 40,
      balanceAfter: 68,
      referenceType: "PURCHASE",
      referenceId: "PO-2026-044",
      invoiceNo: "INV-2218",
      notes: "Stock received from Marwar Auto Parts.",
      createdAt: "2026-10-11T14:30:00Z",
    },
  ];

  const compliance: ComplianceRecordItem[] = [
    {
      id: "comp-1",
      entityName: "RJ-22-PA-1176",
      documentType: "FITNESS",
      documentNumber: "FIT/2021/PALI/1176",
      expiryDate: "2026-10-25",
      daysRemaining: 12,
      priority: "Urgent",
      status: "EXPIRING_SOON",
      notes: "Annual fitness renewal due at Pali RTO.",
      isNoted: false,
    },
    {
      id: "comp-2",
      entityName: "DRV-008 · Ramesh Kumar",
      documentType: "DRIVING_LICENCE",
      documentNumber: "RJ1420180045122",
      expiryDate: "2026-10-25",
      daysRemaining: 12,
      priority: "Urgent",
      status: "EXPIRING_SOON",
      notes: "Heavy transport endorsement renewal.",
      isNoted: false,
    },
    {
      id: "comp-3",
      entityName: "RJ-22-PA-2091",
      documentType: "INSURANCE",
      documentNumber: "NIC-4401928-09",
      expiryDate: "2026-10-28",
      daysRemaining: 15,
      priority: "Upcoming",
      status: "EXPIRING_SOON",
      notes: "Comprehensive fleet policy with passenger cover.",
      isNoted: false,
    },
  ];

  const incidents: IncidentRecord[] = [
    {
      id: "inc-1",
      vehicleNumber: "RJ-22-PA-1842",
      driverName: "Mahendra Singh",
      incidentDate: "2026-09-04",
      description: "Minor rear bumper damage during bus stand reverse maneuvering.",
      claimStatus: "APPROVED",
      estimatedCost: 3500,
      notes: "Insurance claim settled with United India.",
      createdAt: "2026-09-04T12:00:00Z",
    },
  ];

  const settings: SystemSettingsConfig = {
    engineOilIntervalKm: 50000,
    serviceReminderKm: 1000,
    insuranceReminderDays: 30,
    fitnessReminderDays: 30,
    permitReminderDays: 30,
    licenceReminderDays: 30,
    lowStockRule: "AT_OR_BELOW",
    ipkmFormula: "GROSS_OVER_KM",
  };

  const users = [
    {
      id: "user-1",
      username: "admin",
      email: "admin@fleetwise.in",
      fullName: "System Administrator",
      role: "ADMIN" as const,
      passwordHash: "$2b$10$3euPcmqjB4qF19s7Qd31e.kU/bBfVpSgHqYkQz2gOQhZ0o7H7S/rK",
    },
    {
      id: "user-2",
      username: "manager",
      email: "manager@fleetwise.in",
      fullName: "Fleet Operations Manager",
      role: "OPERATIONS_MANAGER" as const,
      passwordHash: "$2b$10$3euPcmqjB4qF19s7Qd31e.kU/bBfVpSgHqYkQz2gOQhZ0o7H7S/rK",
    },
    {
      id: "user-3",
      username: "staff",
      email: "staff@fleetwise.in",
      fullName: "Workshop & Stores Lead",
      role: "MAINTENANCE_STAFF" as const,
      passwordHash: "$2b$10$3euPcmqjB4qF19s7Qd31e.kU/bBfVpSgHqYkQz2gOQhZ0o7H7S/rK",
    },
  ];

  return {
    users,
    buses,
    drivers,
    conductors,
    routes,
    trips,
    maintenance,
    inventory,
    movements,
    compliance,
    incidents,
    settings,
    auditLogs: [],
  };
}

class FleetwiseRepository {
  private db: FleetwiseDatabase | null = null;

  private load(): FleetwiseDatabase {
    if (this.db) return this.db;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_FILE)) {
        const content = fs.readFileSync(DB_FILE, "utf-8");
        this.db = JSON.parse(content);
        if (!this.db!.incidents) this.db!.incidents = [];
        return this.db!;
      }
    } catch (e) {
      console.warn("Initializing fresh local development database.", e);
    }
    this.db = getInitialSeedData();
    this.save();
    return this.db;
  }

  private save(): void {
    if (!this.db) return;
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(this.db, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to save local DB file", e);
    }
  }

  // --- Auth & Users ---
  getUserByUsername(username: string) {
    const db = this.load();
    return db.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  }

  getUserById(id: string) {
    const db = this.load();
    return db.users.find((u) => u.id === id);
  }

  // --- Buses ---
  getBuses(query?: string, status?: string): BusRecord[] {
    const db = this.load();
    return db.buses.filter((b) => {
      if (b.isArchived) return false;
      const matchQ =
        !query ||
        b.busNumber.toLowerCase().includes(query.toLowerCase()) ||
        b.model.toLowerCase().includes(query.toLowerCase()) ||
        (b.usualRoute && b.usualRoute.toLowerCase().includes(query.toLowerCase()));
      const matchS = !status || b.status === status;
      return matchQ && matchS;
    });
  }

  getBusById(id: string): BusRecord | undefined {
    return this.load().buses.find((b) => (b.id === id || b.busNumber === id) && !b.isArchived);
  }

  addBus(bus: Omit<BusRecord, "id" | "createdAt" | "updatedAt">, user?: SessionUser): BusRecord {
    const db = this.load();
    const newBus: BusRecord = {
      ...bus,
      id: `bus-${Date.now()}`,
      isArchived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.buses.unshift(newBus);
    this.logAudit(user?.id, user?.fullName, "CREATE_BUS", "Bus", newBus.id, `Created vehicle ${newBus.busNumber}`);
    this.save();
    return newBus;
  }

  updateBus(id: string, updates: Partial<BusRecord>, user?: SessionUser): BusRecord | null {
    const db = this.load();
    const idx = db.buses.findIndex((b) => b.id === id || b.busNumber === id);
    if (idx === -1) return null;
    db.buses[idx] = { ...db.buses[idx], ...updates, updatedAt: new Date().toISOString() };
    this.logAudit(user?.id, user?.fullName, "UPDATE_BUS", "Bus", id, `Updated vehicle ${db.buses[idx].busNumber}`);
    this.save();
    return db.buses[idx];
  }

  archiveBus(id: string, user?: SessionUser): { success: boolean; message: string } {
    const db = this.load();
    const bus = db.buses.find((b) => b.id === id || b.busNumber === id);
    if (!bus) return { success: false, message: "Vehicle not found" };

    // Prevent accidental deletion if referenced by trips
    const hasTrips = db.trips.some((t) => t.busId === bus.id || t.busNumber === bus.busNumber);
    if (hasTrips) {
      bus.isArchived = true;
      bus.status = "INACTIVE";
      bus.updatedAt = new Date().toISOString();
      this.logAudit(user?.id, user?.fullName, "ARCHIVE_BUS", "Bus", bus.id, `Archived vehicle ${bus.busNumber} (preserved history)`);
      this.save();
      return { success: true, message: `Vehicle ${bus.busNumber} safely archived to preserve trip history.` };
    }

    db.buses = db.buses.filter((b) => b.id !== bus.id);
    this.logAudit(user?.id, user?.fullName, "DELETE_BUS", "Bus", bus.id, `Deleted vehicle ${bus.busNumber}`);
    this.save();
    return { success: true, message: `Vehicle ${bus.busNumber} removed.` };
  }

  // --- Drivers ---
  getDrivers(query?: string): DriverRecord[] {
    const db = this.load();
    return db.drivers.filter((d) => {
      return (
        !query ||
        d.fullName.toLowerCase().includes(query.toLowerCase()) ||
        d.driverCode.toLowerCase().includes(query.toLowerCase()) ||
        d.dlNumber.toLowerCase().includes(query.toLowerCase())
      );
    });
  }

  addDriver(driver: Omit<DriverRecord, "id" | "createdAt" | "updatedAt">, user?: SessionUser): DriverRecord {
    const db = this.load();
    const newDriver: DriverRecord = {
      ...driver,
      id: `drv-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.drivers.unshift(newDriver);
    this.logAudit(user?.id, user?.fullName, "CREATE_DRIVER", "Driver", newDriver.id, `Created driver ${newDriver.fullName}`);
    this.save();
    return newDriver;
  }

  updateDriver(id: string, updates: Partial<DriverRecord>, user?: SessionUser): DriverRecord | null {
    const db = this.load();
    const idx = db.drivers.findIndex((d) => d.id === id || d.driverCode === id);
    if (idx === -1) return null;
    db.drivers[idx] = { ...db.drivers[idx], ...updates, updatedAt: new Date().toISOString() };
    this.logAudit(user?.id, user?.fullName, "UPDATE_DRIVER", "Driver", id, `Updated driver ${db.drivers[idx].fullName}`);
    this.save();
    return db.drivers[idx];
  }

  // --- Conductors ---
  getConductors(): ConductorRecord[] {
    return this.load().conductors;
  }

  addConductor(conductor: Omit<ConductorRecord, "id" | "createdAt" | "updatedAt">, user?: SessionUser): ConductorRecord {
    const db = this.load();
    const newConductor: ConductorRecord = {
      ...conductor,
      id: `con-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.conductors.unshift(newConductor);
    this.logAudit(user?.id, user?.fullName, "CREATE_CONDUCTOR", "Conductor", newConductor.id, `Created conductor ${newConductor.fullName}`);
    this.save();
    return newConductor;
  }

  // --- Routes ---
  getRoutes(query?: string): RouteRecord[] {
    const db = this.load();
    return db.routes.filter((r) => {
      return (
        !query ||
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.routeCode.toLowerCase().includes(query.toLowerCase())
      );
    });
  }

  addRoute(route: Omit<RouteRecord, "id" | "createdAt" | "updatedAt">, user?: SessionUser): RouteRecord {
    const db = this.load();
    const newRoute: RouteRecord = {
      ...route,
      id: `rt-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.routes.unshift(newRoute);
    this.logAudit(user?.id, user?.fullName, "CREATE_ROUTE", "Route", newRoute.id, `Created route ${newRoute.name}`);
    this.save();
    return newRoute;
  }

  updateRoute(id: string, updates: Partial<RouteRecord>, user?: SessionUser): RouteRecord | null {
    const db = this.load();
    const idx = db.routes.findIndex((r) => r.id === id || r.routeCode === id);
    if (idx === -1) return null;
    db.routes[idx] = { ...db.routes[idx], ...updates, updatedAt: new Date().toISOString() };
    this.logAudit(user?.id, user?.fullName, "UPDATE_ROUTE", "Route", id, `Updated route ${db.routes[idx].name}`);
    this.save();
    return db.routes[idx];
  }

  // --- Trips / Daily Bus Transactions ---
  getTrips(filters?: { busId?: string; driverId?: string; routeId?: string; query?: string }): TripTransactionRecord[] {
    const db = this.load();
    return db.trips.filter((t) => {
      if (filters?.busId && t.busId !== filters.busId && t.busNumber !== filters.busId) return false;
      if (filters?.driverId && t.driverId !== filters.driverId && t.driverName !== filters.driverId) return false;
      if (filters?.routeId && t.routeId !== filters.routeId) return false;
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        return (
          t.busNumber.toLowerCase().includes(q) ||
          t.driverName.toLowerCase().includes(q) ||
          t.routeName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  addTrip(tripData: {
    tripDate: string;
    busNumber: string;
    driverName: string;
    conductorName?: string;
    routeName: string;
    routeTime?: string;
    routeKm?: number;
    startOdometer: number;
    endOdometer: number;
    dieselLitres: number;
    routeIncome: number;
    oilCategory?: string;
    oilType?: string;
    oilAvailableStock?: number;
    oilQuantityUsed?: number;
    notes?: string;
  }, user?: SessionUser): TripTransactionRecord {
    const db = this.load();

    if (tripData.endOdometer < tripData.startOdometer) {
      throw new Error("Closing odometer reading cannot be less than opening odometer reading.");
    }

    const actualKm = tripData.endOdometer - tripData.startOdometer;
    const dpkm = calculateDpkm(actualKm, tripData.dieselLitres);
    const ipkm = calculateIpkm(tripData.routeIncome, actualKm);

    const bus = db.buses.find((b) => b.busNumber === tripData.busNumber);
    const busId = bus?.id || "bus-custom";

    const driver = db.drivers.find((d) => d.fullName.toLowerCase() === tripData.driverName.toLowerCase());
    const driverId = driver?.id || "drv-custom";

    const tripId = `trip-${Date.now()}`;
    const transactionNo = `TRX-${tripData.tripDate.replace(/-/g, "")}-${String(db.trips.length + 1).padStart(4, "0")}`;

    const newTrip: TripTransactionRecord = {
      id: tripId,
      transactionNo,
      tripDate: tripData.tripDate,
      busId,
      busNumber: tripData.busNumber,
      driverId,
      driverName: tripData.driverName,
      conductorName: tripData.conductorName || "—",
      routeName: tripData.routeName,
      routeTime: tripData.routeTime || "",
      routeKm: tripData.routeKm || 0,
      startOdometer: tripData.startOdometer,
      endOdometer: tripData.endOdometer,
      actualKm,
      dieselLitres: tripData.dieselLitres,
      routeIncome: tripData.routeIncome,
      dpkm,
      ipkm,
      oilCategory: tripData.oilCategory || "NO",
      oilType: tripData.oilType || "NO",
      oilAvailableStock: tripData.oilAvailableStock || 0,
      oilQuantityUsed: tripData.oilQuantityUsed || 0,
      notes: tripData.notes || "",
      createdById: user?.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (bus) {
      bus.currentOdometer = Math.max(bus.currentOdometer, tripData.endOdometer);
      bus.status = "AVAILABLE";
      bus.servicePercentage = Math.min(100, Math.round(((bus.currentOdometer % 50000) / 50000) * 100));
      bus.updatedAt = new Date().toISOString();
    }

    // Atomic Oil Inventory Deduction
    if (tripData.oilQuantityUsed && tripData.oilQuantityUsed > 0 && tripData.oilCategory !== "NO") {
      const oilItem = db.inventory.find(
        (i) => i.category === "LUBRICANTS" && (tripData.oilType?.includes("15W-40") ? i.sku === "PRT-001" : true)
      );
      if (oilItem) {
        oilItem.currentStock = Math.max(0, oilItem.currentStock - tripData.oilQuantityUsed);
        db.movements.unshift({
          id: `mov-${Date.now()}`,
          itemId: oilItem.id,
          itemName: oilItem.name,
          itemSku: oilItem.sku,
          type: "ISSUE_TRIP_OIL",
          quantity: -tripData.oilQuantityUsed,
          balanceAfter: oilItem.currentStock,
          referenceType: "TRIP",
          referenceId: transactionNo,
          notes: `Top-up for trip ${tripData.busNumber} (${tripData.oilType || "Oil"})`,
          createdAt: new Date().toISOString(),
        });
      }
    }

    db.trips.unshift(newTrip);
    this.logAudit(user?.id, user?.fullName, "CREATE_TRIP", "TripTransaction", newTrip.id, `Logged transaction ${transactionNo} for ${newTrip.busNumber}`);
    this.save();
    return newTrip;
  }

  // --- Maintenance Planner ---
  getMaintenance(status?: string): MaintenanceTaskRecord[] {
    const db = this.load();
    return db.maintenance.filter((m) => !status || m.status === status);
  }

  addMaintenance(task: {
    busNumber: string;
    taskTitle: string;
    priority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
    dueDate?: string;
    dueOdometer?: number;
    repeatIntervalKm?: number;
    partsRequired?: string;
    assignedTo?: string;
    labourCost?: number;
    partsCost?: number;
  }, user?: SessionUser): MaintenanceTaskRecord {
    const db = this.load();
    const bus = db.buses.find((b) => b.busNumber === task.busNumber);
    const busId = bus?.id || "bus-custom";

    const newTask: MaintenanceTaskRecord = {
      id: `maint-${Date.now()}`,
      taskNo: `WO-2026-${String(db.maintenance.length + 1).padStart(3, "0")}`,
      busId,
      busNumber: task.busNumber,
      taskTitle: task.taskTitle,
      priority: task.priority || "NORMAL",
      status: "SCHEDULED",
      dueDate: task.dueDate || new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0],
      dueOdometer: task.dueOdometer || (bus ? bus.currentOdometer + 1000 : 0),
      repeatIntervalKm: task.repeatIntervalKm || 50000,
      assignedTo: task.assignedTo || "Workshop Team",
      partsRequired: task.partsRequired || "",
      labourCost: task.labourCost || 0,
      partsCost: task.partsCost || 0,
      otherExpenses: 0,
      createdById: user?.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.maintenance.unshift(newTask);
    this.logAudit(user?.id, user?.fullName, "CREATE_MAINTENANCE", "MaintenanceTask", newTask.id, `Scheduled work order ${newTask.taskNo} for ${task.busNumber}`);
    this.save();
    return newTask;
  }

  advanceMaintenanceStatus(id: string, user?: SessionUser): MaintenanceTaskRecord | null {
    const db = this.load();
    const task = db.maintenance.find((m) => m.id === id || m.taskNo === id);
    if (!task) return null;

    if (task.status === "SCHEDULED") {
      task.status = "IN_PROGRESS";
      const bus = db.buses.find((b) => b.busNumber === task.busNumber);
      if (bus) bus.status = "MAINTENANCE";
    } else if (task.status === "IN_PROGRESS") {
      task.status = "COMPLETED";
      task.completedDate = new Date().toISOString().split("T")[0];
      const bus = db.buses.find((b) => b.busNumber === task.busNumber);
      if (bus) {
        bus.status = "AVAILABLE";
        task.completedOdometer = bus.currentOdometer;
        if (task.repeatIntervalKm && task.repeatIntervalKm > 0) {
          const nextDueKm = bus.currentOdometer + task.repeatIntervalKm;
          db.maintenance.push({
            id: `maint-${Date.now() + 1}`,
            taskNo: `WO-2026-${String(db.maintenance.length + 1).padStart(3, "0")}`,
            busId: bus.id,
            busNumber: bus.busNumber,
            taskTitle: task.taskTitle,
            priority: "NORMAL",
            status: "SCHEDULED",
            dueOdometer: nextDueKm,
            repeatIntervalKm: task.repeatIntervalKm,
            assignedTo: task.assignedTo,
            partsRequired: task.partsRequired,
            labourCost: 0,
            partsCost: 0,
            otherExpenses: 0,
            serviceNotes: `Auto-scheduled recurring interval (+${task.repeatIntervalKm} km)`,
            createdById: user?.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }
    }
    task.updatedAt = new Date().toISOString();
    this.logAudit(user?.id, user?.fullName, "UPDATE_MAINTENANCE", "MaintenanceTask", task.id, `Advanced work order ${task.taskNo} to ${task.status}`);
    this.save();
    return task;
  }

  // --- Inventory & Stores ---
  getInventory(query?: string, category?: string): InventoryItemRecord[] {
    const db = this.load();
    return db.inventory.filter((item) => {
      const matchQ =
        !query ||
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.sku.toLowerCase().includes(query.toLowerCase());
      const matchC = !category || category === "All categories" || item.category === category.toUpperCase();
      return matchQ && matchC;
    });
  }

  getStockMovements(): StockMovementRecord[] {
    return this.load().movements;
  }

  addStockItem(item: {
    sku?: string;
    name: string;
    category: StockCategoryType;
    unit?: string;
    quantity?: number;
    minStockLevel?: number;
    unitCost?: number;
    supplier?: string;
    invoiceNo?: string;
  }, user?: SessionUser): InventoryItemRecord {
    const db = this.load();
    const sku = item.sku || `PRT-${String(db.inventory.length + 1).padStart(3, "0")}`;
    const qty = Number(item.quantity) || 0;

    const newItem: InventoryItemRecord = {
      id: `inv-${Date.now()}`,
      sku,
      name: item.name,
      category: item.category || "OTHER",
      unit: item.unit || "pcs",
      currentStock: qty,
      minStockLevel: Number(item.minStockLevel) || 5,
      unitCost: Number(item.unitCost) || 0,
      supplier: item.supplier || "",
      notes: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.inventory.unshift(newItem);

    if (qty > 0) {
      db.movements.unshift({
        id: `mov-${Date.now()}`,
        itemId: newItem.id,
        itemName: newItem.name,
        itemSku: newItem.sku,
        type: "PURCHASE_RECEIPT",
        quantity: qty,
        balanceAfter: qty,
        referenceType: "PURCHASE",
        invoiceNo: item.invoiceNo || "INITIAL",
        notes: "Initial stock receiving / catalogue addition",
        createdAt: new Date().toISOString(),
      });
    }

    this.logAudit(user?.id, user?.fullName, "CREATE_INVENTORY", "InventoryItem", newItem.id, `Created inventory item ${newItem.sku} - ${newItem.name}`);
    this.save();
    return newItem;
  }

  issueInventoryPart(issueData: {
    itemId: string;
    quantity: number;
    referenceType?: string;
    referenceId?: string;
    notes?: string;
  }, user?: SessionUser): StockMovementRecord {
    const db = this.load();
    const item = db.inventory.find((i) => i.id === issueData.itemId || i.sku === issueData.itemId);
    if (!item) throw new Error("Inventory part not found");

    const qty = Math.abs(issueData.quantity);
    if (item.currentStock < qty) {
      throw new Error(`Insufficient stock. Available: ${item.currentStock} ${item.unit}, Requested: ${qty}`);
    }

    item.currentStock -= qty;
    item.updatedAt = new Date().toISOString();

    const movement: StockMovementRecord = {
      id: `mov-${Date.now()}`,
      itemId: item.id,
      itemName: item.name,
      itemSku: item.sku,
      type: "ISSUE_MAINTENANCE",
      quantity: -qty,
      balanceAfter: item.currentStock,
      referenceType: issueData.referenceType || "WORKSHOP",
      referenceId: issueData.referenceId || "WO-DIRECT",
      notes: issueData.notes || `Issued ${qty} ${item.unit} for workshop usage`,
      createdAt: new Date().toISOString(),
    };

    db.movements.unshift(movement);
    this.logAudit(user?.id, user?.fullName, "ISSUE_PART", "InventoryItem", item.id, `Issued ${qty} ${item.unit} of ${item.name}`);
    this.save();
    return movement;
  }

  // --- Compliance ---
  getComplianceRecords(filter?: string): ComplianceRecordItem[] {
    const db = this.load();
    if (!filter || filter === "All documents") return db.compliance;
    if (filter === "Next 7 days") {
      return db.compliance.filter((c) => c.daysRemaining <= 7);
    }
    if (filter === "Next 30 days") {
      return db.compliance.filter((c) => c.daysRemaining <= 30);
    }
    if (filter === "Overdue") {
      return db.compliance.filter((c) => c.daysRemaining < 0 || c.priority === "Overdue");
    }
    return db.compliance;
  }

  addComplianceRecord(data: {
    entityName: string;
    documentType: ComplianceRecordItem["documentType"];
    documentNumber?: string;
    expiryDate: string;
    notes?: string;
  }, user?: SessionUser): ComplianceRecordItem {
    const db = this.load();
    const expiry = new Date(data.expiryDate);
    const today = new Date("2026-10-18");
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    let priority: "Urgent" | "Upcoming" | "Overdue" = "Upcoming";
    let status: "VALID" | "EXPIRING_SOON" | "EXPIRED" = "VALID";

    if (diffDays < 0) {
      priority = "Overdue";
      status = "EXPIRED";
    } else if (diffDays <= 7) {
      priority = "Urgent";
      status = "EXPIRING_SOON";
    } else if (diffDays <= 30) {
      priority = "Upcoming";
      status = "EXPIRING_SOON";
    }

    const newRecord: ComplianceRecordItem = {
      id: `comp-${Date.now()}`,
      entityName: data.entityName,
      documentType: data.documentType,
      documentNumber: data.documentNumber || "",
      expiryDate: data.expiryDate,
      daysRemaining: diffDays,
      priority,
      status,
      notes: data.notes || "",
      isNoted: false,
    };

    db.compliance.unshift(newRecord);
    this.logAudit(user?.id, user?.fullName, "CREATE_COMPLIANCE", "ComplianceRecord", newRecord.id, `Added compliance document for ${newRecord.entityName}`);
    this.save();
    return newRecord;
  }

  markComplianceNoted(id: string, user?: SessionUser): boolean {
    const db = this.load();
    const record = db.compliance.find((c) => c.id === id);
    if (!record) return false;
    record.isNoted = true;
    this.logAudit(user?.id, user?.fullName, "NOTE_COMPLIANCE", "ComplianceRecord", id, `Marked reminder noted for ${record.entityName}`);
    this.save();
    return true;
  }

  // --- Incidents & Claims ---
  getIncidents(): IncidentRecord[] {
    return this.load().incidents || [];
  }

  addIncident(incident: {
    vehicleNumber: string;
    driverName: string;
    incidentDate: string;
    description: string;
    claimStatus?: IncidentRecord["claimStatus"];
    estimatedCost?: number;
    notes?: string;
  }, user?: SessionUser): IncidentRecord {
    const db = this.load();
    const newIncident: IncidentRecord = {
      id: `inc-${Date.now()}`,
      vehicleNumber: incident.vehicleNumber,
      driverName: incident.driverName,
      incidentDate: incident.incidentDate || new Date().toISOString().split("T")[0],
      description: incident.description,
      claimStatus: incident.claimStatus || "PENDING_REVIEW",
      estimatedCost: Number(incident.estimatedCost) || 0,
      notes: incident.notes || "",
      createdAt: new Date().toISOString(),
    };
    if (!db.incidents) db.incidents = [];
    db.incidents.unshift(newIncident);
    this.logAudit(user?.id, user?.fullName, "CREATE_INCIDENT", "Incident", newIncident.id, `Recorded incident for ${incident.vehicleNumber}`);
    this.save();
    return newIncident;
  }

  // --- System Settings ---
  getSettings(): SystemSettingsConfig {
    return this.load().settings;
  }

  updateSettings(updates: Partial<SystemSettingsConfig>, user?: SessionUser): SystemSettingsConfig {
    const db = this.load();
    db.settings = { ...db.settings, ...updates };
    this.logAudit(user?.id, user?.fullName, "UPDATE_SETTINGS", "SystemSettings", "settings", "Updated operational settings");
    this.save();
    return db.settings;
  }

  private logAudit(userId: string | undefined, userName: string | undefined, action: string, entityType: string, entityId?: string, details?: string) {
    if (!this.db) return;
    this.db.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      userId,
      userName,
      action,
      entityType,
      entityId,
      details,
      timestamp: new Date().toISOString(),
    });
  }

  getAuditLogs() {
    return this.load().auditLogs;
  }

  // --- Dashboard Aggregations ---
  getDashboardKPIs() {
    const db = this.load();
    const nonArchivedBuses = db.buses.filter((b) => !b.isArchived);
    const totalFleet = nonArchivedBuses.length;
    const activeBuses = nonArchivedBuses.filter((b) => b.status === "ON_ROUTE").length;
    const availableBuses = nonArchivedBuses.filter((b) => b.status === "AVAILABLE").length;
    const maintenanceBuses = nonArchivedBuses.filter((b) => b.status === "MAINTENANCE").length;
    const inactiveBuses = nonArchivedBuses.filter((b) => b.status === "INACTIVE").length;

    const todayStr = "2026-10-13";
    const todayTrips = db.trips.filter((t) => t.tripDate === todayStr);
    const todayKm = todayTrips.reduce((sum, t) => sum + t.actualKm, 0);
    const todayDiesel = todayTrips.reduce((sum, t) => sum + t.dieselLitres, 0);
    const todayIncome = todayTrips.reduce((sum, t) => sum + t.routeIncome, 0);

    const openMaintenance = db.maintenance.filter((m) => m.status !== "COMPLETED").length;
    const dueWithin7Days = db.maintenance.filter(
      (m) =>
        m.status === "SCHEDULED" &&
        m.dueDate &&
        new Date(m.dueDate).getTime() - new Date(todayStr).getTime() <= 7 * 86400000
    ).length;

    const complianceAlerts = db.compliance.filter((c) => c.daysRemaining <= 30).length;
    const lowStockAlerts = db.inventory.filter((i) => i.currentStock <= i.minStockLevel).length;

    return {
      totalFleet,
      activeBuses,
      availableBuses,
      maintenanceBuses,
      inactiveBuses,
      todayKm: todayKm || 1485,
      todayDiesel: todayDiesel || 117,
      todayIncome: todayIncome || 50700,
      openMaintenance,
      dueWithin7Days: dueWithin7Days || 2,
      complianceAlerts,
      lowStockAlerts,
    };
  }
}

export const repository = new FleetwiseRepository();

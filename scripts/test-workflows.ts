/**
 * FleetWise Core Workflows Automated Test Suite
 * Tests authorization, route selection, odometer validation, mileage calculations,
 * stock deductions, maintenance completion, and expiry reminders.
 */

import { repository } from "../src/lib/db/repository";
import { checkPermission } from "../src/lib/auth/auth";
import { calculateDpkm, calculateIpkm } from "../src/lib/utils/formatters";

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, detail?: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${testName} ${detail ? `(${detail})` : ""}`);
    failed++;
  }
}

async function runTests() {
  console.log("\n========================================================");
  console.log("  FLEETWISE AUTOMATED WORKFLOW TEST SUITE");
  console.log("========================================================\n");

  // 1. Authorization & Role Matrix Tests
  console.log("[1] Testing Role-Based Authorization Matrix...");
  assert(
    checkPermission("ADMIN", "canManageSettings") === true,
    "Admin can manage system settings"
  );
  assert(
    checkPermission("OPERATIONS_MANAGER", "canManageSettings") === false,
    "Operations Manager cannot manage system settings"
  );
  assert(
    checkPermission("OPERATIONS_MANAGER", "canLogTrips") === true,
    "Operations Manager can log trips"
  );
  assert(
    checkPermission("MAINTENANCE_STAFF", "canManageVehicles") === false,
    "Maintenance Staff cannot alter vehicle master"
  );
  assert(
    checkPermission("MAINTENANCE_STAFF", "canManageInventory") === true,
    "Maintenance Staff can manage inventory"
  );

  // 2. Calculations: DPKM and IPKM Tests
  console.log("\n[2] Testing Fuel Economy (DPKM) & Revenue (IPKM) Calculations...");
  const dpkm1 = calculateDpkm(150, 42); // 150 km / 42 L = 3.57 km/L
  assert(dpkm1 === 3.57, "DPKM calculates 150 km / 42 L = 3.57 km/L");

  const dpkmZero = calculateDpkm(150, 0);
  assert(dpkmZero === 0, "DPKM safely returns 0 when diesel litres = 0");

  const ipkm1 = calculateIpkm(18700, 150); // ₹18,700 / 150 km = ₹124.67/km
  assert(ipkm1 === 124.67, "IPKM calculates ₹18,700 / 150 km = ₹124.67/km");

  // 3. Odometer Validation & Non-Permanent Route Assignment
  console.log("\n[3] Testing Odometer Validation & Trip Submission...");
  const bus = repository.getBusById("RJ-22-PA-1842");
  assert(!!bus, "Test bus RJ-22-PA-1842 exists in repository");

  const prevOdo = bus ? bus.currentOdometer : 184260;

  // Test failure on invalid odometer (closing < opening)
  let failedAsExpected = false;
  try {
    repository.addTrip({
      tripDate: "2026-10-18",
      busNumber: "RJ-22-PA-1842",
      driverName: "Mahendra Singh",
      routeName: "FALNA - MOKALSAR",
      startOdometer: prevOdo + 100,
      endOdometer: prevOdo + 50, // Invalid!
      dieselLitres: 40,
      routeIncome: 15000,
    });
  } catch {
    failedAsExpected = true;
  }
  assert(
    failedAsExpected,
    "Trip entry rejects closing odometer < opening odometer with error"
  );

  // Test successful trip entry with dynamic route (non-permanent assignment)
  const initialStock = repository.getInventory().find((i) => i.sku === "PRT-001")?.currentStock || 68;

  const validTrip = repository.addTrip({
    tripDate: "2026-10-18",
    busNumber: "RJ-22-PA-1842",
    driverName: "Mahendra Singh",
    routeName: "JODHPUR - SADRI", // Different route!
    routeTime: "08:40 AM",
    routeKm: 350,
    startOdometer: prevOdo,
    endOdometer: prevOdo + 180,
    dieselLitres: 50,
    routeIncome: 22000,
    oilCategory: "Engine oil",
    oilType: "15W-40",
    oilAvailableStock: initialStock,
    oilQuantityUsed: 3, // Consumed 3 litres
    notes: "Automated test trip log",
  });

  assert(validTrip.actualKm === 180, "Trip correctly calculates actualKm = 180");
  assert(validTrip.dpkm === 3.6, "Trip correctly calculates dpkm = 3.6 km/L");

  const updatedBus = repository.getBusById("RJ-22-PA-1842");
  assert(
    updatedBus?.currentOdometer === prevOdo + 180,
    "Bus current odometer updated safely to new closing reading"
  );

  // 4. Stores & Oil Inventory Deduction (Atomic Ledger)
  console.log("\n[4] Testing Atomic Oil Inventory Deduction...");
  const updatedStock = repository.getInventory().find((i) => i.sku === "PRT-001")?.currentStock || 0;
  assert(
    updatedStock === initialStock - 3,
    `Stock ledger accurately deducted 3L oil (${initialStock} -> ${updatedStock})`
  );

  const movements = repository.getStockMovements();
  const latestMovement = movements[0];
  assert(
    latestMovement.type === "ISSUE_TRIP_OIL" && latestMovement.quantity === -3,
    "StockMovement ledger entry recorded with reference to trip"
  );

  // 5. Maintenance Progression & Auto-recurring Schedule
  console.log("\n[5] Testing Maintenance Work Order Progression...");
  const newOrder = repository.addMaintenance({
    busNumber: "RJ-22-PA-3214",
    taskTitle: "Engine Oil Service (Test)",
    repeatIntervalKm: 50000,
  });
  assert(newOrder.status === "SCHEDULED", "Work order created with SCHEDULED status");

  const inProgressOrder = repository.advanceMaintenanceStatus(newOrder.id);
  assert(inProgressOrder?.status === "IN_PROGRESS", "Work order advanced to IN_PROGRESS");

  const completedOrder = repository.advanceMaintenanceStatus(newOrder.id);
  assert(completedOrder?.status === "COMPLETED", "Work order advanced to COMPLETED");

  const allMaint = repository.getMaintenance();
  const autoScheduledNext = allMaint.find(
    (m) =>
      m.busNumber === "RJ-22-PA-3214" &&
      m.status === "SCHEDULED" &&
      m.serviceNotes?.includes("Auto-scheduled recurring interval")
  );
  assert(
    !!autoScheduledNext,
    "Next recurring 50,000 km maintenance automatically scheduled upon completion"
  );

  // 6. Compliance & Expiry Reminders
  console.log("\n[6] Testing Compliance Reminder Filtering...");
  const urgentItems = repository.getComplianceRecords("Next 7 days");
  const thirtyDayItems = repository.getComplianceRecords("Next 30 days");
  assert(thirtyDayItems.length >= urgentItems.length, "30-day compliance filter includes upcoming & urgent items");

  console.log("\n========================================================");
  console.log(`  TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log("========================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((e) => {
  console.error(e);
  process.exit(1);
});

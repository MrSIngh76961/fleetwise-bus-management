import { NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";

export async function GET() {
  const kpis = repository.getDashboardKPIs();
  const buses = repository.getBuses().slice(0, 5);
  const routes = repository.getRoutes().slice(0, 3);
  const compliance = repository.getComplianceRecords().slice(0, 3);
  const maintenance = repository.getMaintenance().slice(0, 3);

  return NextResponse.json({
    kpis,
    recentBuses: buses,
    popularRoutes: routes,
    priorityAlerts: compliance,
    recentMaintenance: maintenance,
  });
}

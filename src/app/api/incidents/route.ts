import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET() {
  const incidents = repository.getIncidents();
  return NextResponse.json({ incidents });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageVehicles")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to record incidents." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.vehicleNumber || !body.description) {
      return NextResponse.json({ error: "Vehicle number and incident description are required." }, { status: 400 });
    }

    const incident = repository.addIncident({
      vehicleNumber: body.vehicleNumber,
      driverName: body.driverName || "Unassigned",
      incidentDate: body.incidentDate || new Date().toISOString().split("T")[0],
      description: body.description,
      claimStatus: body.claimStatus || "PENDING_REVIEW",
      estimatedCost: Number(body.estimatedCost) || 0,
      notes: body.notes || "",
    }, session);

    return NextResponse.json({ success: true, incident });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to record incident";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || undefined;
  const drivers = repository.getDrivers(query);
  return NextResponse.json({ drivers });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageDrivers")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to manage drivers." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.fullName) {
      return NextResponse.json({ error: "Driver name is required" }, { status: 400 });
    }

    const newDriver = repository.addDriver({
      driverCode: body.driverCode || `DRV-${String(Math.floor(100 + Math.random() * 900))}`,
      fullName: body.fullName.trim(),
      fatherName: body.fatherName || "",
      contactNumber: body.contactNumber || "",
      address: body.address || "",
      dlNumber: body.dlNumber || "RJ1420240000000",
      dlExpiry: body.dlExpiry || "2027-12-31",
      status: "ACTIVE",
      assignedBus: body.assignedBus || "Unassigned",
      notes: body.notes || "",
    }, session);

    return NextResponse.json({ success: true, driver: newDriver });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to add driver";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageDrivers")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to edit drivers." }, { status: 403 });
    }

    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Driver ID is required." }, { status: 400 });
    }

    const updated = repository.updateDriver(body.id, body, session);
    if (!updated) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, driver: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update driver";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || undefined;
  const status = searchParams.get("status") || undefined;
  const buses = repository.getBuses(query, status);
  return NextResponse.json({ buses });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageVehicles")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to manage vehicles." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.busNumber || !body.model) {
      return NextResponse.json({ error: "Bus registration number and vehicle model are required" }, { status: 400 });
    }

    const existing = repository.getBusById(body.busNumber);
    if (existing) {
      return NextResponse.json({ error: `Vehicle with registration number ${body.busNumber} already exists` }, { status: 409 });
    }

    const newBus = repository.addBus({
      busNumber: body.busNumber.toUpperCase().trim(),
      model: body.model.trim(),
      currentOdometer: Number(body.currentOdometer) || 0,
      status: body.status || "AVAILABLE",
      servicePercentage: 0,
      notes: body.notes || "",
      assignedDriver: body.assignedDriver || "Unassigned",
      usualRoute: "Manual per transaction",
      ownerName: body.ownerName || "Marwar Fleet Lines",
      insuranceExpiry: body.insuranceExpiry,
      fitnessExpiry: body.fitnessExpiry,
      permitExpiry: body.permitExpiry,
      pucExpiry: body.pucExpiry,
    }, session);

    return NextResponse.json({ success: true, bus: newBus });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create vehicle";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageVehicles")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to edit vehicles." }, { status: 403 });
    }

    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Vehicle ID is required." }, { status: 400 });
    }

    const updated = repository.updateBus(body.id, body, session);
    if (!updated) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, bus: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update vehicle";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canDeleteRecords")) {
      return NextResponse.json({ error: "Forbidden: Only Administrators can delete or archive vehicles." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Vehicle ID is required." }, { status: 400 });
    }

    const result = repository.archiveBus(id, session);
    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: result.message });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to archive vehicle";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

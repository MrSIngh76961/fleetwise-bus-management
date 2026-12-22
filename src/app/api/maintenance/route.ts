import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || undefined;
  const maintenance = repository.getMaintenance(status);
  return NextResponse.json({ maintenance });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageMaintenance")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to manage maintenance." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.busNumber || !body.taskTitle) {
      return NextResponse.json({ error: "Vehicle and maintenance task are required" }, { status: 400 });
    }

    const newTask = repository.addMaintenance({
      busNumber: body.busNumber,
      taskTitle: body.taskTitle,
      priority: body.priority || "NORMAL",
      dueDate: body.dueDate,
      dueOdometer: Number(body.dueOdometer) || undefined,
      repeatIntervalKm: Number(body.repeatIntervalKm) || 50000,
      partsRequired: body.partsRequired || "",
      assignedTo: body.assignedTo || "Workshop Team",
      labourCost: Number(body.labourCost) || 0,
      partsCost: Number(body.partsCost) || 0,
    }, session);

    return NextResponse.json({ success: true, task: newTask });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to schedule maintenance";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageMaintenance")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to update maintenance." }, { status: 403 });
    }

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Work order ID is required" }, { status: 400 });
    }

    const updated = repository.advanceMaintenanceStatus(id, session);
    if (!updated) {
      return NextResponse.json({ error: "Work order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, task: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to advance work order";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

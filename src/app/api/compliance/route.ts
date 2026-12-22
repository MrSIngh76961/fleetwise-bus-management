import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter") || undefined;
  const compliance = repository.getComplianceRecords(filter);
  return NextResponse.json({ compliance });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageVehicles")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to add compliance documents." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.entityName || !body.documentType || !body.expiryDate) {
      return NextResponse.json({ error: "Vehicle/Person, Document Type, and Expiry Date are required." }, { status: 400 });
    }

    const newRecord = repository.addComplianceRecord({
      entityName: body.entityName,
      documentType: body.documentType,
      documentNumber: body.documentNumber || "",
      expiryDate: body.expiryDate,
      notes: body.notes || "",
    }, session);

    return NextResponse.json({ success: true, record: newRecord });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to add compliance document";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    const { id } = await req.json();

    if (!id) {
      return NextResponse.json({ error: "Document ID is required." }, { status: 400 });
    }

    const success = repository.markComplianceNoted(id, session || undefined);
    if (!success) {
      return NextResponse.json({ error: "Document record not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Reminder marked as noted" });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to mark reminder noted";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET() {
  const conductors = repository.getConductors();
  return NextResponse.json({ conductors });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageDrivers")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to manage staff." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.fullName) {
      return NextResponse.json({ error: "Conductor name is required" }, { status: 400 });
    }

    const newConductor = repository.addConductor({
      conductorCode: body.conductorCode || `CON-${String(Math.floor(100 + Math.random() * 900))}`,
      fullName: body.fullName.trim(),
      fatherName: body.fatherName || "",
      contactNumber: body.contactNumber || "",
      address: body.address || "",
      status: "ACTIVE",
      notes: body.notes || "",
    }, session);

    return NextResponse.json({ success: true, conductor: newConductor });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to add conductor";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

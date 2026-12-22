import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageInventory")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to issue parts." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.itemId || !body.quantity) {
      return NextResponse.json({ error: "Part selection and quantity are required." }, { status: 400 });
    }

    const movement = repository.issueInventoryPart({
      itemId: body.itemId,
      quantity: Number(body.quantity),
      referenceType: body.referenceType || "WORKSHOP",
      referenceId: body.referenceId || "WO-MANUAL",
      notes: body.notes || "",
    }, session);

    return NextResponse.json({ success: true, movement });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to issue part";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

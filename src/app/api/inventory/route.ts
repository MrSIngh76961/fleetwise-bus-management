import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || undefined;
  const category = searchParams.get("category") || undefined;
  const items = repository.getInventory(query, category);
  const movements = repository.getStockMovements();
  return NextResponse.json({ items, movements });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageInventory")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to manage inventory." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ error: "Part name is required" }, { status: 400 });
    }

    const newItem = repository.addStockItem({
      sku: body.sku,
      name: body.name.trim(),
      category: body.category || "OTHER",
      unit: body.unit || "pcs",
      quantity: Number(body.quantity) || 0,
      minStockLevel: Number(body.minStockLevel) || 5,
      unitCost: Number(body.unitCost) || 0,
      supplier: body.supplier || "",
      invoiceNo: body.invoiceNo || "",
    }, session);

    return NextResponse.json({ success: true, item: newItem });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to add inventory item";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

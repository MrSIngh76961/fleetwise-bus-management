import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("query") || undefined;
  const routes = repository.getRoutes(query);
  return NextResponse.json({ routes });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageRoutes")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to manage routes." }, { status: 403 });
    }

    const body = await req.json();

    if (!body.name || body.distanceKm === undefined || body.distanceKm === "") {
      return NextResponse.json({ error: "Route name and distance in KM are required" }, { status: 400 });
    }

    const newRoute = repository.addRoute({
      routeCode: body.routeCode || String(100 + repository.getRoutes().length),
      name: body.name.toUpperCase().trim(),
      defaultTime: body.defaultTime || "Not set",
      distanceKm: Number(body.distanceKm),
      status: "ACTIVE",
    }, session);

    return NextResponse.json({ success: true, route: newRoute });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create route";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canManageRoutes")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to edit routes." }, { status: 403 });
    }

    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: "Route ID is required." }, { status: 400 });
    }

    const updated = repository.updateRoute(body.id, body, session);
    if (!updated) {
      return NextResponse.json({ error: "Route not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, route: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update route";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

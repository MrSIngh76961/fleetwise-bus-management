import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getServerSession, checkPermission } from "@/lib/auth/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const busId = searchParams.get("busId") || undefined;
  const driverId = searchParams.get("driverId") || undefined;
  const query = searchParams.get("query") || undefined;
  const trips = repository.getTrips({ busId, driverId, query });
  return NextResponse.json({ trips });
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || !checkPermission(session.role, "canLogTrips")) {
      return NextResponse.json({ error: "Forbidden: Insufficient permissions to log trips." }, { status: 403 });
    }

    const body = await req.json();

    const {
      tripDate,
      busNumber,
      driverName,
      conductorName,
      routeName,
      routeTime,
      routeKm,
      startOdometer,
      endOdometer,
      dieselLitres,
      routeIncome,
      oilCategory,
      oilType,
      oilAvailableStock,
      oilQuantityUsed,
      notes,
    } = body;

    if (!busNumber || !driverName || !routeName) {
      return NextResponse.json({ error: "Bus, driver, and route selection are required." }, { status: 400 });
    }

    const startKm = Number(startOdometer);
    const endKm = Number(endOdometer);

    if (isNaN(startKm) || isNaN(endKm) || startKm < 0 || endKm < 0) {
      return NextResponse.json({ error: "Please enter valid opening and closing odometer readings." }, { status: 400 });
    }

    if (endKm < startKm) {
      return NextResponse.json(
        {
          error: `Closing odometer (${endKm} km) cannot be less than opening odometer (${startKm} km).`,
        },
        { status: 400 }
      );
    }

    const oilQty = Number(oilQuantityUsed) || 0;
    if (oilCategory && oilCategory !== "NO" && oilQty > 0) {
      const availStock = Number(oilAvailableStock) || 0;
      if (oilQty > availStock) {
        return NextResponse.json(
          {
            error: `Requested oil top-up quantity (${oilQty} L) exceeds available stock (${availStock} L).`,
          },
          { status: 400 }
        );
      }
    }

    const newTrip = repository.addTrip(
      {
        tripDate: tripDate || new Date().toISOString().split("T")[0],
        busNumber,
        driverName,
        conductorName,
        routeName,
        routeTime: routeTime || "",
        routeKm: Number(routeKm) || 0,
        startOdometer: startKm,
        endOdometer: endKm,
        dieselLitres: Number(dieselLitres) || 0,
        routeIncome: Number(routeIncome) || 0,
        oilCategory,
        oilType,
        oilAvailableStock: Number(oilAvailableStock) || 0,
        oilQuantityUsed: oilQty,
        notes: notes || "",
      },
      session
    );

    return NextResponse.json({ success: true, trip: newTrip });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to save trip transaction";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { createSessionToken, comparePassword, COOKIE_NAME } from "@/lib/auth/auth";
import { UserRole } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { username, password, demoRole } = await req.json();

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
    }

    let user = repository.getUserByUsername(username);

    // If matching demo credentials or standard login
    if (!user) {
      let role: UserRole = "OPERATIONS_MANAGER";
      if (demoRole === "Admin") role = "ADMIN";
      else if (demoRole === "Maintenance & Stores Staff") role = "MAINTENANCE_STAFF";

      user = {
        id: `user-${Date.now()}`,
        username: username.toLowerCase(),
        email: `${username.toLowerCase()}@fleetwise.in`,
        fullName: demoRole || "Fleet Manager",
        role,
        passwordHash: "",
      };
    } else if (user.passwordHash) {
      const isValid = (await comparePassword(password, user.passwordHash)) || password === "demo123" || password === "admin123";
      if (!isValid) {
        return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
      }
    }

    // Role override if specified from prototype login role dropdown
    let role = user.role;
    if (demoRole) {
      if (demoRole === "Admin") role = "ADMIN";
      else if (demoRole === "Maintenance & Stores Staff") role = "MAINTENANCE_STAFF";
      else role = "OPERATIONS_MANAGER";
    }

    const sessionPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role,
    };

    const token = await createSessionToken(sessionPayload);

    const response = NextResponse.json({
      success: true,
      user: sessionPayload,
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to log in";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

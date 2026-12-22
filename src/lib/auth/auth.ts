import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { SessionUser, UserRole } from "@/lib/types";

const JWT_SECRET_STRING = process.env.JWT_SECRET || "fleetwise_super_secure_jwt_secret_change_in_production_min32chars";
const SECRET_KEY = new TextEncoder().encode(JWT_SECRET_STRING);
export const COOKIE_NAME = "fleetwise_session";

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, 10);
}

export async function comparePassword(plainText: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainText, hash);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET_KEY);
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return {
      id: payload.id as string,
      username: payload.username as string,
      email: payload.email as string,
      fullName: payload.fullName as string,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Role-Based Access Control matrix
 */
export const ROLE_PERMISSIONS: Record<UserRole, {
  canManageUsers: boolean;
  canManageSettings: boolean;
  canManageVehicles: boolean;
  canManageDrivers: boolean;
  canManageRoutes: boolean;
  canLogTrips: boolean;
  canManageMaintenance: boolean;
  canManageInventory: boolean;
  canViewReports: boolean;
  canExportData: boolean;
  canDeleteRecords: boolean;
}> = {
  ADMIN: {
    canManageUsers: true,
    canManageSettings: true,
    canManageVehicles: true,
    canManageDrivers: true,
    canManageRoutes: true,
    canLogTrips: true,
    canManageMaintenance: true,
    canManageInventory: true,
    canViewReports: true,
    canExportData: true,
    canDeleteRecords: true,
  },
  OPERATIONS_MANAGER: {
    canManageUsers: false,
    canManageSettings: false,
    canManageVehicles: true,
    canManageDrivers: true,
    canManageRoutes: true,
    canLogTrips: true,
    canManageMaintenance: true,
    canManageInventory: true,
    canViewReports: true,
    canExportData: true,
    canDeleteRecords: false,
  },
  MAINTENANCE_STAFF: {
    canManageUsers: false,
    canManageSettings: false,
    canManageVehicles: false,
    canManageDrivers: false,
    canManageRoutes: false,
    canLogTrips: true, // can log / view daily KM
    canManageMaintenance: true,
    canManageInventory: true,
    canViewReports: true,
    canExportData: false,
    canDeleteRecords: false,
  },
};

export function checkPermission(role: UserRole, permission: keyof typeof ROLE_PERMISSIONS["ADMIN"]): boolean {
  return ROLE_PERMISSIONS[role]?.[permission] ?? false;
}

"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Search } from "lucide-react";
import { SessionUser } from "@/lib/types";

interface TopbarProps {
  user?: SessionUser | null;
  onSearch?: (query: string) => void;
}

export function Topbar({ user, onSearch }: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchVal, setSearchVal] = useState("");

  const pageNames: Record<string, string> = {
    "/": "Overview",
    "/buses": "Bus register",
    "/routes": "Routes & assignments",
    "/km": "Daily KM & trips",
    "/maintenance": "Maintenance planner",
    "/inventory": "Stores & inventory",
    "/drivers": "Drivers & conductors",
    "/compliance": "Compliance centre",
    "/analytics": "Income & IPKM",
    "/reports": "Reports & documents",
    "/settings": "Settings & roles",
  };

  const currentTitle = pageNames[pathname] || "Workspace";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "AD";

  const roleDisplay =
    user?.role === "ADMIN"
      ? "Admin"
      : user?.role === "MAINTENANCE_STAFF"
      ? "Maintenance & Stores Staff"
      : "Fleet / Operations Manager";

  return (
    <header className="topbar">
      <div className="crumb">
        Workspace / <b>{currentTitle}</b>
      </div>

      <div className="topright">
        <label className="searchbox">
          <Search size={15} />
          <input
            placeholder="Search anything..."
            value={searchVal}
            onChange={(e) => {
              setSearchVal(e.target.value);
              onSearch?.(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && searchVal.trim()) {
                router.push(`/buses?query=${encodeURIComponent(searchVal.trim())}`);
              }
            }}
          />
        </label>

        <button
          className="iconbtn"
          title="Compliance & Expiry Notifications"
          onClick={() => router.push("/compliance")}
        >
          <Bell size={18} />
          <span className="notifdot"></span>
        </button>

        <div className="avatar">{initials}</div>

        <div className="userlabel">
          {roleDisplay}
          <small>{user?.username || "fleet.admin"}</small>
        </div>

        <button
          className="iconbtn"
          title="Sign out of workspace"
          onClick={handleLogout}
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}

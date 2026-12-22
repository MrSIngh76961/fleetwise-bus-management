"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Bus,
  GitFork,
  TrendingUp,
  Wrench,
  Package,
  Users,
  Clock,
  PieChart,
  FileText,
  Settings,
} from "lucide-react";

interface SidebarProps {
  complianceCount?: number;
}

export function Sidebar({ complianceCount = 6 }: SidebarProps) {
  const pathname = usePathname();

  const navGroups = [
    {
      label: "OVERVIEW",
      items: [
        { href: "/", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
      ],
    },
    {
      label: "FLEET OPERATIONS",
      items: [
        { href: "/buses", label: "Bus register", icon: <Bus size={18} /> },
        { href: "/routes", label: "Routes & assignments", icon: <GitFork size={18} /> },
        { href: "/km", label: "Daily KM & trips", icon: <TrendingUp size={18} /> },
      ],
    },
    {
      label: "WORKSHOP & STORES",
      items: [
        { href: "/maintenance", label: "Maintenance planner", icon: <Wrench size={18} /> },
        { href: "/inventory", label: "Stores & inventory", icon: <Package size={18} /> },
      ],
    },
    {
      label: "PEOPLE & COMPLIANCE",
      items: [
        { href: "/drivers", label: "Drivers & conductors", icon: <Users size={18} /> },
        {
          href: "/compliance",
          label: "Compliance centre",
          icon: <Clock size={18} />,
          count: complianceCount,
        },
      ],
    },
    {
      label: "INSIGHTS",
      items: [
        { href: "/analytics", label: "Income & IPKM", icon: <PieChart size={18} /> },
        { href: "/reports", label: "Reports & documents", icon: <FileText size={18} /> },
      ],
    },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brandmark">F</div>
        <div>
          <h1>FleetWise</h1>
          <small>BUS OPERATIONS</small>
        </div>
      </div>

      {navGroups.map((group, gIdx) => (
        <React.Fragment key={gIdx}>
          <div className="navlabel">{group.label}</div>
          {group.items.map((item, iIdx) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={iIdx}
                href={item.href}
                className={`navbtn ${isActive ? "active" : ""}`}
              >
                <span className="ico">{item.icon}</span>
                <span className="navtext">{item.label}</span>
                {item.count ? <span className="count">{item.count}</span> : null}
              </Link>
            );
          })}
        </React.Fragment>
      ))}

      <div className="navlabel">SYSTEM</div>
      <Link
        href="/settings"
        className={`navbtn ${pathname === "/settings" ? "active" : ""}`}
      >
        <span className="ico"><Settings size={18} /></span>
        <span className="navtext">Settings & roles</span>
      </Link>

      <div className="sidefoot">
        <span className="online"></span>
        Production ready system
        <br />
        FleetWise Rajasthan · v4.1
      </div>
    </aside>
  );
}

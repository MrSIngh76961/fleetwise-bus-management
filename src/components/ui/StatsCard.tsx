import React from "react";

interface StatsCardProps {
  title: string;
  value: string | number;
  foot: React.ReactNode;
  icon: string | React.ReactNode;
  iconCls?: "i-blue" | "i-green" | "i-amber" | "i-red";
}

export function StatsCard({ title, value, foot, icon, iconCls = "i-blue" }: StatsCardProps) {
  return (
    <div className="card stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <span className={`stat-icon ${iconCls}`}>{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-foot">{foot}</div>
    </div>
  );
}

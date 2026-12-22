import React from "react";

interface StatusPillProps {
  status: string;
}

export function StatusPill({ status }: StatusPillProps) {
  let colorClass = "p-gray";

  switch (status) {
    case "On Route":
    case "ON_ROUTE":
    case "Scheduled":
    case "SCHEDULED":
      colorClass = "p-blue";
      break;
    case "Available":
    case "AVAILABLE":
    case "Completed":
    case "COMPLETED":
    case "Active":
    case "ACTIVE":
    case "VALID":
      colorClass = "p-green";
      break;
    case "Maintenance":
    case "MAINTENANCE":
    case "In Progress":
    case "IN_PROGRESS":
    case "Upcoming":
    case "EXPIRING_SOON":
      colorClass = "p-amber";
      break;
    case "Expired":
    case "EXPIRED":
    case "Urgent":
    case "Low Stock":
    case "LOW_STOCK":
    case "Overdue":
      colorClass = "p-red";
      break;
    default:
      colorClass = "p-gray";
  }

  // Format label nicely
  const displayLabel = status
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return <span className={`pill ${colorClass}`}>{displayLabel}</span>;
}

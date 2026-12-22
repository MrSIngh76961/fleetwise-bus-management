"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { exportToExcel } from "@/lib/utils/formatters";
import { RouteRecord, SessionUser } from "@/lib/types";

export default function RoutesPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [query, setQuery] = useState("");
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const loadData = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => {});

    const params = new URLSearchParams();
    if (query) params.set("query", query);

    fetch(`/api/routes?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.routes) setRoutes(d.routes);
      })
      .catch(() => {});
  }, [query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = () => {
    const exportData = routes.map((r, i) => ({
      "S.No.": i + 1,
      "Route ID": r.routeCode,
      "Route Name": r.name,
      "Default Route Timing": r.defaultTime || "Not set",
      "Route Distance (KM)": r.distanceKm,
      Status: r.status,
    }));
    exportToExcel(exportData, "fleetwise-routes-master", "Routes");
    showToast("Route master transferred to Excel");
  };

  const uniqueRouteNames = new Set(routes.map((r) => r.name)).size;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} onSearch={(q) => setQuery(q)} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">FLEET OPERATIONS</div>
              <h2>Route master</h2>
              <p>
                Add and maintain routes here. Saved routes appear in the manual transaction dropdown;
                buses have no permanent route assignment.
              </p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("route")}
              >
                ＋ Add route
              </button>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Transfer to Excel
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Route records"
              value={routes.length}
              foot="Saved in route master"
              icon="⇄"
              iconCls="i-blue"
            />
            <StatsCard
              title="Unique route names"
              value={uniqueRouteNames}
              foot="Route timings may differ"
              icon="◷"
              iconCls="i-green"
            />
            <StatsCard
              title="Route distance"
              value="Manual / master"
              foot="Selectable per transaction"
              icon="↗"
              iconCls="i-amber"
            />
            <StatsCard
              title="Bus assignment"
              value="Not assigned"
              foot="Select route for each entry"
              icon="▤"
              iconCls="i-red"
            />
          </div>

          {/* Main Table Card */}
          <div className="card tablecard">
            <div className="tablehead">
              <div>
                <h3>Route master records</h3>
                <p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: "11px" }}>
                  Route ID, name, timing and distance
                </p>
              </div>
              <input
                className="filter"
                placeholder="Search route..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>S.No.</th>
                    <th>Route ID</th>
                    <th>Route name</th>
                    <th>Route timing</th>
                    <th>Route KM</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {routes.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td><b>{r.routeCode}</b></td>
                      <td>
                        <b>{r.name}</b>
                      </td>
                      <td>{r.defaultTime || "Not set"}</td>
                      <td>
                        <b>{r.distanceKm}</b> km
                      </td>
                      <td>
                        <button
                          className="mini"
                          onClick={() => showToast(`Route ${r.routeCode} · ${r.name} selected`)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                  {routes.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "40px" }}>
                        No routes found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="tablehead" style={{ borderTop: "1px solid #f0f4f9" }}>
              <div style={{ display: "flex", gap: "9px" }}>
                <button className="btn secondary" onClick={handleExport}>
                  Transfer to Excel
                </button>
                <button className="btn secondary" onClick={() => window.print()}>
                  Print
                </button>
              </div>
            </div>
          </div>

          <div className="sectionnote" style={{ marginTop: "18px" }}>
            <b>Manual assignment rule:</b> Routes are NOT permanently assigned to buses. A bus
            may operate different routes on different trips. Selecting a route in daily transactions
            suggests its default time and distance, while permitting individual trip adjustments.
          </div>
        </section>
      </main>

      <ActionModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onSuccess={loadData}
      />
    </div>
  );
}

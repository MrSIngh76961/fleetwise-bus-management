"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { ActionModals } from "@/components/modals/ActionModals";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { fmt, fmtDate, exportToCSV } from "@/lib/utils/formatters";
import { BusRecord, SessionUser } from "@/lib/types";

export default function BusesPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedBus, setSelectedBus] = useState<BusRecord | null>(null);
  const [targetBusForEdit, setTargetBusForEdit] = useState<BusRecord | null>(null);

  const loadData = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => {});

    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/buses?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.buses) setBuses(d.buses);
      })
      .catch(() => {});
  }, [query, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = () => {
    const exportData = buses.map((b) => ({
      "Bus Number": b.busNumber,
      "Vehicle Model": b.model,
      "Current Odometer (KM)": b.currentOdometer,
      Status: b.status,
      "Service Usage %": b.servicePercentage,
      "Assigned Driver": b.assignedDriver || "Unassigned",
      "Owner Name": b.ownerName || "Marwar Fleet Lines",
      "Insurance Expiry": b.insuranceExpiry || "Not entered",
      "Fitness Expiry": b.fitnessExpiry || "Not entered",
      "Permit Expiry": b.permitExpiry || "Not entered",
    }));
    exportToCSV(exportData, "fleetwise-buses-register");
    showToast("CSV export prepared for all vehicles");
  };

  const handleArchiveBus = async (bus: BusRecord) => {
    if (!confirm(`Are you sure you want to archive vehicle ${bus.busNumber}? Historical trips will be safely preserved.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/buses?id=${bus.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(data.message || "Vehicle archived.");
      loadData();
      if (selectedBus?.id === bus.id) setSelectedBus(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to archive vehicle";
      showToast(msg);
    }
  };

  const onRouteCount = buses.filter((b) => b.status === "ON_ROUTE").length;
  const inMaintenanceCount = buses.filter((b) => b.status === "MAINTENANCE").length;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} onSearch={(q) => setQuery(q)} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">FLEET OPERATIONS</div>
              <h2>Bus & vehicle register</h2>
              <p>
                Manage vehicle registration and odometer status. Routes are entered manually for
                each daily transaction.
              </p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("bus")}
              >
                ＋ Register vehicle
              </button>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Export CSV
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Registered vehicles"
              value={buses.length}
              foot="Across fleet"
              icon="▰"
              iconCls="i-blue"
            />
            <StatsCard
              title="On route"
              value={onRouteCount}
              foot="Currently operating"
              icon="↗"
              iconCls="i-green"
            />
            <StatsCard
              title="In maintenance"
              value={inMaintenanceCount}
              foot="Workshop / service"
              icon="⚙"
              iconCls="i-amber"
            />
            <StatsCard
              title="Service progress"
              value="68%"
              foot="Average service interval used"
              icon="◷"
              iconCls="i-red"
            />
          </div>

          {/* Main Table Card */}
          <div className="card tablecard">
            <div className="tablehead">
              <h3>All vehicles</h3>
              <div className="tabletools">
                <input
                  className="filter"
                  placeholder="Search bus, model, route..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <select
                  className="filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All statuses</option>
                  <option value="ON_ROUTE">On Route</option>
                  <option value="AVAILABLE">Available</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
              </div>
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Bus / Vehicle</th>
                    <th>Usual route</th>
                    <th>Odometer</th>
                    <th>Next service</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {buses.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <div className="buscell">
                          <div className="busicon">▰</div>
                          <div>
                            <b>{b.busNumber}</b>
                            <small>{b.model}</small>
                          </div>
                        </div>
                      </td>
                      <td>{b.usualRoute || "Manual per transaction"}</td>
                      <td>
                        <b>{fmt(b.currentOdometer)}</b> <small>km</small>
                      </td>
                      <td>
                        <span className="progress">
                          <span style={{ width: `${b.servicePercentage}%` }}></span>
                        </span>
                        {b.servicePercentage}%
                      </td>
                      <td>
                        <StatusPill status={b.status} />
                      </td>
                      <td>
                        <div className="rowactions">
                          <button
                            className="mini"
                            onClick={() => setSelectedBus(b)}
                          >
                            View
                          </button>
                          <button
                            className="mini"
                            onClick={() => {
                              setTargetBusForEdit(b);
                              setActiveModal("editBus");
                            }}
                          >
                            Edit
                          </button>
                          <button
                            className="mini"
                            onClick={() => setActiveModal("km")}
                          >
                            + KM
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {buses.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "40px" }}>
                        No vehicles found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Vehicle Record Checklist */}
          <div className="card">
            <div className="cardhead">
              <div>
                <h3>Vehicle record checklist</h3>
                <p>Keep these details up to date for each bus</p>
              </div>
            </div>
            <div className="grid threecol">
              {[
                { title: "Registration & RC details", icon: "▤" },
                { title: "Chassis / engine number", icon: "⚙" },
                { title: "Insurance, fitness, permit & PUC", icon: "◷" },
                { title: "Owner and vehicle model", icon: "♙" },
                { title: "Odometer history", icon: "↗" },
                { title: "Assigned route & driver", icon: "⇄" },
              ].map((x, i) => (
                <div className="alert" key={i}>
                  <div className="alertico i-blue">{x.icon}</div>
                  <div>
                    <strong>{x.title}</strong>
                    <p>Available in vehicle profile</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Vehicle Profile Details Modal */}
      {selectedBus && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedBus(null)}
          title={`Vehicle Profile: ${selectedBus.busNumber}`}
        >
          <div className="grid twocol" style={{ marginBottom: "20px" }}>
            <div className="card" style={{ padding: "16px" }}>
              <strong style={{ display: "block", marginBottom: "12px", color: "var(--blue)" }}>
                Vehicle & Registration Details
              </strong>
              <div style={{ display: "grid", gap: "8px", fontSize: "12px" }}>
                <div><b>Model:</b> {selectedBus.model}</div>
                <div><b>Owner:</b> {selectedBus.ownerName || "Marwar Fleet Lines"}</div>
                <div><b>RC Number:</b> {selectedBus.rcNumber || "RJ22/2021/004812"}</div>
                <div><b>Chassis:</b> {selectedBus.chassisNumber || "MB1BAXF41LE829141"}</div>
                <div><b>Engine:</b> {selectedBus.engineNumber || "ALV4D184209"}</div>
                <div><b>Current Odometer:</b> {fmt(selectedBus.currentOdometer)} km</div>
              </div>
            </div>

            <div className="card" style={{ padding: "16px" }}>
              <strong style={{ display: "block", marginBottom: "12px", color: "var(--blue)" }}>
                Compliance & Validity Dates
              </strong>
              <div style={{ display: "grid", gap: "8px", fontSize: "12px" }}>
                <div><b>Insurance:</b> {fmtDate(selectedBus.insuranceExpiry)} ({selectedBus.insuranceProvider || "United India"})</div>
                <div><b>Fitness Certificate:</b> {fmtDate(selectedBus.fitnessExpiry)}</div>
                <div><b>Route Permit:</b> {fmtDate(selectedBus.permitExpiry)} (Permit: {selectedBus.permitNumber || "RAJ/STAGE/814"})</div>
                <div><b>PUC:</b> {fmtDate(selectedBus.pucExpiry)}</div>
                <div><b>Road Tax:</b> {selectedBus.roadTaxStatus || "PAID"} (Due: {fmtDate(selectedBus.roadTaxDueDate)})</div>
                <div><b>Operating Status:</b> <StatusPill status={selectedBus.status} /></div>
              </div>
            </div>
          </div>

          <div className="sectionnote">
            <b>Operating Policy:</b> This vehicle does not have a permanent route assignment. In
            FleetWise, routes are selected per daily transaction, supporting dynamic scheduling
            across Rajasthan corridors.
          </div>

          <div className="formactions">
            <button
              className="btn danger"
              onClick={() => handleArchiveBus(selectedBus)}
            >
              Archive Vehicle
            </button>
            <button className="btn secondary" onClick={() => setSelectedBus(null)}>
              Close
            </button>
            <button
              className="btn secondary"
              onClick={() => {
                setTargetBusForEdit(selectedBus);
                setSelectedBus(null);
                setActiveModal("editBus");
              }}
            >
              Edit Details
            </button>
            <button
              className="btn primary"
              onClick={() => {
                setSelectedBus(null);
                setActiveModal("km");
              }}
            >
              + Log Daily KM
            </button>
          </div>
        </Modal>
      )}

      <ActionModals
        activeModal={activeModal}
        targetItem={targetBusForEdit}
        onClose={() => {
          setActiveModal(null);
          setTargetBusForEdit(null);
        }}
        onSuccess={loadData}
      />
    </div>
  );
}

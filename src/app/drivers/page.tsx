"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { fmtDate, exportToCSV } from "@/lib/utils/formatters";
import { DriverRecord, ConductorRecord, IncidentRecord, SessionUser } from "@/lib/types";

export default function DriversPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [drivers, setDrivers] = useState<DriverRecord[]>([]);
  const [conductors, setConductors] = useState<ConductorRecord[]>([]);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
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

    fetch(`/api/drivers?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.drivers) setDrivers(d.drivers);
      })
      .catch(() => {});

    fetch("/api/conductors")
      .then((r) => r.json())
      .then((d) => {
        if (d.conductors) setConductors(d.conductors);
      })
      .catch(() => {});

    fetch("/api/incidents")
      .then((r) => r.json())
      .then((d) => {
        if (d.incidents) setIncidents(d.incidents);
      })
      .catch(() => {});
  }, [query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = () => {
    const exportData = drivers.map((d) => ({
      "Driver Code": d.driverCode,
      Name: d.fullName,
      "Father Name": d.fatherName || "—",
      "DL Number": d.dlNumber,
      "DL Expiry": d.dlExpiry || "—",
      "Contact Number": d.contactNumber || "—",
      Status: d.status,
    }));
    exportToCSV(exportData, "fleetwise-drivers-register");
    showToast("Driver register exported to CSV");
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} onSearch={(q) => setQuery(q)} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">PEOPLE & COMPLIANCE</div>
              <h2>Drivers & conductors</h2>
              <p>
                Manage personal details, licence expiry, bus assignment and incident / claim history.
              </p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("driver")}
              >
                ＋ Add driver
              </button>
              <button
                className="btn secondary"
                onClick={() => setActiveModal("conductor")}
              >
                ＋ Add conductor
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Active drivers"
              value={drivers.length}
              foot="Across current fleet"
              icon="♙"
              iconCls="i-blue"
            />
            <StatsCard
              title="Conductors"
              value={conductors.length}
              foot="Ticket and cash staff"
              icon="♙"
              iconCls="i-green"
            />
            <StatsCard
              title="Licence alerts"
              value="02"
              foot="Expiring in 30 days"
              icon="◷"
              iconCls="i-red"
            />
            <StatsCard
              title="Incident records"
              value={incidents.length}
              foot="Claims / accidents on file"
              icon="▤"
              iconCls="i-amber"
            />
          </div>

          {/* Drivers Table Card */}
          <div className="card tablecard" style={{ marginBottom: "20px" }}>
            <div className="tablehead">
              <h3>Driver register</h3>
              <div className="tabletools">
                <input
                  className="filter"
                  placeholder="Search driver or DL..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="btn secondary" onClick={handleExport}>
                  ⇩ Export CSV
                </button>
              </div>
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Driver</th>
                    <th>Father&apos;s name</th>
                    <th>DL number</th>
                    <th>Licence expiry</th>
                    <th>Assigned bus</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((d) => {
                    const initials = d.fullName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2);
                    return (
                      <tr key={d.id}>
                        <td>
                          <div className="buscell">
                            <div
                              className="avatar"
                              style={{
                                width: "34px",
                                height: "34px",
                                borderRadius: "10px",
                                background: "#e9efff",
                                color: "#356df3",
                                fontSize: "12px",
                              }}
                            >
                              {initials}
                            </div>
                            <div>
                              <b>{d.fullName}</b>
                              <small>{d.driverCode}</small>
                            </div>
                          </div>
                        </td>
                        <td>{d.fatherName || "—"}</td>
                        <td>{d.dlNumber}</td>
                        <td>{fmtDate(d.dlExpiry)}</td>
                        <td>{d.assignedBus || "Unassigned"}</td>
                        <td>
                          <StatusPill status={d.status} />
                        </td>
                        <td>
                          <button
                            className="mini"
                            onClick={() =>
                              showToast(`Driver: ${d.fullName} (DL: ${d.dlNumber}, Exp: ${fmtDate(d.dlExpiry)})`)
                            }
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {drivers.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "40px" }}>
                        No drivers found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Conductors Table Card */}
          <div className="card tablecard" style={{ marginBottom: "20px" }}>
            <div className="tablehead">
              <div>
                <h3>Conductors register</h3>
                <p style={{ margin: "4px 0 0", color: "var(--muted)", fontSize: "11px" }}>
                  Active conductors available for trip assignments
                </p>
              </div>
              <button
                className="btn secondary"
                onClick={() => setActiveModal("conductor")}
              >
                ＋ Add conductor
              </button>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Conductor Code</th>
                    <th>Full Name</th>
                    <th>Father&apos;s Name</th>
                    <th>Contact</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {conductors.map((c) => (
                    <tr key={c.id}>
                      <td><b>{c.conductorCode}</b></td>
                      <td><b>{c.fullName}</b></td>
                      <td>{c.fatherName || "—"}</td>
                      <td>{c.contactNumber || "—"}</td>
                      <td>
                        <StatusPill status={c.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lower Two-Column Grid: Checklist & Incident Log */}
          <div className="grid twocol">
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Driver profile checklist</h3>
                  <p>Details required for day-to-day operations and RTO compliance</p>
                </div>
              </div>
              <div className="grid threecol">
                {[
                  "Driver ID & full name",
                  "Father's name",
                  "Phone & home address",
                  "DL number & expiry date",
                  "Joining date & status",
                  "Assigned bus & route history",
                ].map((x, i) => (
                  <div className="alert" key={i}>
                    <div className="alertico i-blue">✓</div>
                    <div>
                      <strong>{x}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Incident & claim log</h3>
                  <p>Safety records and insurance claims</p>
                </div>
                <button
                  className="btn secondary"
                  onClick={() => setActiveModal("incident")}
                >
                  ＋ Record incident
                </button>
              </div>
              <div className="alertlist">
                {incidents.map((inc) => (
                  <div className="alert" key={inc.id}>
                    <div className="alertico i-amber">!</div>
                    <div style={{ flex: 1 }}>
                      <strong>{inc.vehicleNumber} · {inc.driverName}</strong>
                      <p>{inc.description}</p>
                      <time>{fmtDate(inc.incidentDate)} · Claim: {inc.claimStatus}</time>
                    </div>
                  </div>
                ))}
              </div>
            </div>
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

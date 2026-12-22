"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { fmt, fmtDate, exportToCSV } from "@/lib/utils/formatters";
import { MaintenanceTaskRecord, SessionUser } from "@/lib/types";

export default function MaintenancePage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [tasks, setTasks] = useState<MaintenanceTaskRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const loadData = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      });

    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/maintenance?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.maintenance) setTasks(d.maintenance);
      });
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdvanceStatus = async (id: string) => {
    try {
      const res = await fetch("/api/maintenance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`Work order updated to: ${data.task.status}`);
      loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update work order";
      showToast(msg);
    }
  };

  const handleExport = () => {
    const exportData = tasks.map((m) => ({
      "Work Order No": m.taskNo || m.id,
      Vehicle: m.busNumber,
      Task: m.taskTitle,
      Priority: m.priority,
      Status: m.status,
      "Due Date": m.dueDate || "—",
      "Due Odometer (KM)": m.dueOdometer || "—",
      "Parts Required": m.partsRequired || "—",
      "Assigned To": m.assignedTo || "—",
      "Labour Cost (₹)": m.labourCost,
      "Parts Cost (₹)": m.partsCost,
    }));
    exportToCSV(exportData, "fleetwise-maintenance-orders");
    showToast("Maintenance orders exported to CSV");
  };

  const openWorkOrders = tasks.filter((t) => t.status !== "COMPLETED").length;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">WORKSHOP & STORES</div>
              <h2>Maintenance planner</h2>
              <p>
                Schedule service by date or odometer interval, record work and track parts consumed.
              </p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("maintenance")}
              >
                ＋ Schedule service
              </button>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Export CSV
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Open work orders"
              value={openWorkOrders}
              foot="Scheduled or in progress"
              icon="⚙"
              iconCls="i-amber"
            />
            <StatsCard
              title="Due this week"
              value="03"
              foot="Across all vehicles"
              icon="◷"
              iconCls="i-red"
            />
            <StatsCard
              title="Completed this month"
              value="18"
              foot="Historical service count"
              icon="✓"
              iconCls="i-green"
            />
            <StatsCard
              title="Avg. downtime"
              value="1.4 days"
              foot="Fleet availability indicator"
              icon="◴"
              iconCls="i-blue"
            />
          </div>

          <div className="sectionnote">
            <b>Service interval is configurable per maintenance item:</b> For example, engine oil
            and filter may be due every 45,000–50,000 km, while other jobs can use date-based or
            daily intervals. Advancing a completed task auto-schedules the next recurring interval.
          </div>

          {/* Table Card */}
          <div className="card tablecard">
            <div className="tablehead">
              <h3>Service work orders</h3>
              <div className="tabletools">
                <select
                  className="filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All statuses</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Maintenance task</th>
                    <th>Due date</th>
                    <th>Due odometer</th>
                    <th>Parts / material</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((m) => (
                    <tr key={m.id}>
                      <td>
                        <b>{m.busNumber}</b>
                        <small style={{ display: "block", color: "#8d99aa", marginTop: "2px" }}>
                          {m.taskNo || "WO-2026"}
                        </small>
                      </td>
                      <td>{m.taskTitle}</td>
                      <td>{fmtDate(m.dueDate)}</td>
                      <td>{m.dueOdometer ? `${fmt(m.dueOdometer)} km` : "—"}</td>
                      <td>{m.partsRequired || "Inspection"}</td>
                      <td>
                        <StatusPill status={m.status} />
                      </td>
                      <td>
                        <button
                          className="mini"
                          onClick={() => handleAdvanceStatus(m.id)}
                        >
                          {m.status === "SCHEDULED"
                            ? "Start job"
                            : m.status === "IN_PROGRESS"
                            ? "Complete"
                            : "View details"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {tasks.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "40px" }}>
                        No work orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lower Two-Column Grid */}
          <div className="grid twocol">
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Maintenance workflow</h3>
                  <p>Recommended operational sequence</p>
                </div>
              </div>
              <div className="alertlist">
                {[
                  { title: "Scheduled", desc: "Planned by date or odometer threshold" },
                  { title: "Assigned", desc: "Workshop staff or technician allocated" },
                  { title: "In Progress", desc: "Work active; parts and labour recorded" },
                  { title: "Awaiting Parts", desc: "Job paused until stores stock arrives" },
                  { title: "Completed", desc: "Close work order and schedule next recurring interval" },
                ].map((x, i) => (
                  <div className="alert" key={i}>
                    <div className={`alertico ${i === 4 ? "i-green" : "i-blue"}`}>{i + 1}</div>
                    <div>
                      <strong>{x.title}</strong>
                      <p>{x.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Service history snapshot</h3>
                  <p>Recent service records</p>
                </div>
                <button
                  className="linkbtn"
                  onClick={() => showToast("Vehicle 360 service timeline opened")}
                >
                  View timeline ↗
                </button>
              </div>
              <div className="routecards">
                <div className="route">
                  <div className="routebadge">12 Oct</div>
                  <div className="routeinfo">
                    <b>RJ-22-PA-1842 · General inspection</b>
                    <small>Labour and inspection recorded</small>
                  </div>
                  <StatusPill status="COMPLETED" />
                </div>

                <div className="route">
                  <div className="routebadge">08 Oct</div>
                  <div className="routeinfo">
                    <b>RJ-22-PA-3214 · Oil replacement</b>
                    <small>Parts consumed: Engine oil 18L, Filter</small>
                  </div>
                  <StatusPill status="COMPLETED" />
                </div>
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

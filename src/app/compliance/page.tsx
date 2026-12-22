"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { fmtDate, exportToCSV } from "@/lib/utils/formatters";
import { ComplianceRecordItem, SessionUser } from "@/lib/types";

export default function CompliancePage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [records, setRecords] = useState<ComplianceRecordItem[]>([]);
  const [filter, setFilter] = useState("Next 30 days");
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const loadData = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => {});

    const params = new URLSearchParams();
    if (filter) params.set("filter", filter);

    fetch(`/api/compliance?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.compliance) setRecords(d.compliance);
      })
      .catch(() => {});
  }, [filter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMarkNoted = async (id: string, name: string) => {
    try {
      const res = await fetch("/api/compliance", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`Reminder noted for ${name}`);
      loadData();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to mark noted";
      showToast(msg);
    }
  };

  const handleExport = () => {
    const exportData = records.map((r) => ({
      "Vehicle / Person": r.entityName,
      "Document Type": r.documentType,
      "Document Number": r.documentNumber || "—",
      "Expiry Date": r.expiryDate,
      "Days Remaining": `${r.daysRemaining} days`,
      Priority: r.priority,
      Status: r.status,
    }));
    exportToCSV(exportData, "fleetwise-compliance-reminders");
    showToast("Compliance reminders exported to CSV");
  };

  return (
    <div className="app">
      <Sidebar complianceCount={records.length} />

      <main className="main">
        <Topbar user={user} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">PEOPLE & COMPLIANCE</div>
              <h2>Compliance centre</h2>
              <p>Track insurance, fitness, permits, PUC, tax and driving licence expiries.</p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("complianceDoc")}
              >
                ＋ Add document
              </button>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Export CSV
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Expiring in 30 days"
              value={records.filter((r) => r.daysRemaining <= 30).length}
              foot="Across fleet & drivers"
              icon="◷"
              iconCls="i-red"
            />
            <StatsCard
              title="Insurance up to date"
              value="23 / 25"
              foot="2 policies need attention"
              icon="▤"
              iconCls="i-green"
            />
            <StatsCard
              title="Fitness certificates"
              value="22 / 25"
              foot="3 renewals pending"
              icon="✓"
              iconCls="i-amber"
            />
            <StatsCard
              title="Licence renewals"
              value="02"
              foot="Next 30 days"
              icon="♙"
              iconCls="i-blue"
            />
          </div>

          <div className="sectionnote">
            <b>Reminder policy:</b> Show alerts approximately 30 days before expiry by default, with
            escalated urgent alerts within 7 days and overdue tracking. Notifications keep your fleet
            in full compliance with Rajasthan RTO regulations.
          </div>

          {/* Table Card */}
          <div className="card tablecard">
            <div className="tablehead">
              <h3>Upcoming expiry reminders</h3>
              <div className="tabletools">
                <select
                  className="filter"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option>Next 30 days</option>
                  <option>Next 7 days</option>
                  <option>Overdue</option>
                  <option>All documents</option>
                </select>
                <button className="btn secondary" onClick={() => window.print()}>
                  ⎙ Print
                </button>
              </div>
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Vehicle / Person</th>
                    <th>Document</th>
                    <th>Expiry date</th>
                    <th>Time left</th>
                    <th>Priority</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <b>{item.entityName}</b>
                      </td>
                      <td>
                        {item.documentType.replace(/_/g, " ")}
                        <small style={{ display: "block", color: "#8d99aa", marginTop: "2px" }}>
                          {item.documentNumber || "Certificate on file"}
                        </small>
                      </td>
                      <td>{fmtDate(item.expiryDate)}</td>
                      <td>
                        <b>{item.daysRemaining} days</b>
                      </td>
                      <td>
                        <StatusPill status={item.priority} />
                      </td>
                      <td>
                        <button
                          className="mini"
                          onClick={() => handleMarkNoted(item.id, item.entityName)}
                        >
                          {item.isNoted ? "Noted ✓" : "Mark noted"}
                        </button>
                      </td>
                    </tr>
                  ))}
                  {records.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: "center", padding: "40px" }}>
                        No upcoming expiries found for this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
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

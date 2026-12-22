"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { UsageBarChart } from "@/components/charts/UsageBarChart";
import { useToast } from "@/components/ui/Toast";
import { fmt, fmtDate, exportToCSV } from "@/lib/utils/formatters";
import { TripTransactionRecord, SessionUser } from "@/lib/types";

export default function AnalyticsPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [trips, setTrips] = useState<TripTransactionRecord[]>([]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      });

    fetch("/api/trips")
      .then((r) => r.json())
      .then((d) => {
        if (d.trips) setTrips(d.trips);
      });
  }, []);

  const totalKm = trips.reduce((sum, t) => sum + t.actualKm, 0);
  const totalIncome = trips.reduce((sum, t) => sum + t.routeIncome, 0);
  const totalDiesel = trips.reduce((sum, t) => sum + t.dieselLitres, 0);
  const avgIpkm = totalKm > 0 ? (totalIncome / totalKm).toFixed(2) : "0.00";
  const avgDpkm = totalDiesel > 0 ? (totalKm / totalDiesel).toFixed(2) : "3.70";

  const handleExport = () => {
    const exportData = trips.map((t) => ({
      Date: t.tripDate,
      Bus: t.busNumber,
      Route: t.routeName,
      "Actual KM": t.actualKm,
      "Route Income (₹)": t.routeIncome,
      "Diesel (L)": t.dieselLitres,
      "Income / KM (₹)": t.ipkm,
      "DPKM (km/L)": t.dpkm,
    }));
    exportToCSV(exportData, "fleetwise-analytics-ipkm");
    showToast("Trip analytics exported to CSV");
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">INSIGHTS & FINANCIALS</div>
              <h2>Income & fleet analytics</h2>
              <p>Track monthly route income, running kilometres, fuel use and cost-per-kilometre indicators.</p>
            </div>
            <div className="actions">
              <button className="btn primary" onClick={handleExport}>
                ⇩ Export report
              </button>
              <button className="btn secondary" onClick={() => window.print()}>
                ⎙ Print
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Recorded trip KM"
              value={fmt(totalKm)}
              foot="Total running distance"
              icon="↗"
              iconCls="i-blue"
            />
            <StatsCard
              title="Recorded income"
              value={`₹${fmt(totalIncome)}`}
              foot="Total ticket collections"
              icon="₹"
              iconCls="i-green"
            />
            <StatsCard
              title="Income / KM"
              value={`₹${avgIpkm}`}
              foot="Formula: income ÷ actual KM"
              icon="◉"
              iconCls="i-amber"
            />
            <StatsCard
              title="Fuel efficiency"
              value={`${avgDpkm} km/L`}
              foot="Average diesel economy"
              icon="⛽"
              iconCls="i-red"
            />
          </div>

          <div className="sectionnote">
            <b>IPKM Formula & Configuration:</b> This module displays <code>Income ÷ Actual KM</code> as the
            operational formula. In the client interview, verify whether IPKM should be based on gross ticket
            collection or net margin after fuel & toll expenses, and whether calculation should be trip-wise
            or monthly aggregate.
          </div>

          {/* Charts & Metrics Grid */}
          <div className="grid twocol">
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Monthly operating trend</h3>
                  <p>Daily running distance and fuel consumption</p>
                </div>
                <select className="filter" onChange={() => showToast("Year range updated")}>
                  <option>2026</option>
                  <option>2025</option>
                </select>
              </div>
              <UsageBarChart />
            </div>

            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Useful fleet metrics</h3>
                  <p>Performance indicators for operations management</p>
                </div>
              </div>
              {[
                { title: "Income per actual KM", value: `₹${avgIpkm}`, note: "Gross revenue indicator" },
                { title: "Diesel per 100 KM", value: "27.2 L", note: "Fleet fuel consumption" },
                { title: "Maintenance cost per KM", value: "₹4.20", note: "Spare parts & workshop labour" },
                { title: "Vehicle downtime", value: "1.4 days", note: "Average maintenance duration" },
              ].map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "15px 0",
                    borderBottom: "1px solid var(--line)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div>
                    <b style={{ fontSize: "12px", color: "var(--ink)" }}>{m.title}</b>
                    <div style={{ color: "var(--muted)", fontSize: "10px", marginTop: "4px" }}>
                      {m.note}
                    </div>
                  </div>
                  <strong style={{ fontSize: "18px", color: "var(--ink)" }}>{m.value}</strong>
                </div>
              ))}
            </div>
          </div>

          {/* Trip-wise income / KM Table */}
          <div className="card tablecard">
            <div className="tablehead">
              <h3>Trip-wise income / KM register</h3>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Export CSV
              </button>
            </div>
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Bus</th>
                    <th>Route</th>
                    <th>Actual KM</th>
                    <th>Income</th>
                    <th>Income / KM</th>
                    <th>DPKM</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map((t) => (
                    <tr key={t.id}>
                      <td>{fmtDate(t.tripDate)}</td>
                      <td><b>{t.busNumber}</b></td>
                      <td>{t.routeName}</td>
                      <td><b>{t.actualKm}</b> km</td>
                      <td>₹{fmt(t.routeIncome)}</td>
                      <td>
                        <b style={{ color: "var(--blue)" }}>₹{t.ipkm ? t.ipkm.toFixed(2) : "0.00"}</b>
                      </td>
                      <td>
                        <span style={{ color: "#14835b", fontWeight: 700 }}>
                          {t.dpkm ? `${t.dpkm} km/L` : "—"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {trips.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "40px" }}>
                        No trip records logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

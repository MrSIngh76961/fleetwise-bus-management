"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { fmt, fmtDate, exportToExcel } from "@/lib/utils/formatters";
import { TripTransactionRecord, SessionUser } from "@/lib/types";

export default function KmPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [trips, setTrips] = useState<TripTransactionRecord[]>([]);
  const [query, setQuery] = useState("");
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const loadData = useCallback(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      });

    const params = new URLSearchParams();
    if (query) params.set("query", query);

    fetch(`/api/trips?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.trips) setTrips(d.trips);
      });
  }, [query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = () => {
    const exportData = trips.map((t) => ({
      "Transaction ID": t.transactionNo,
      Date: t.tripDate,
      Bus: t.busNumber,
      Driver: t.driverName,
      Conductor: t.conductorName || "—",
      Route: t.routeName,
      "Route Time": t.routeTime || "—",
      "Route KM": t.routeKm || 0,
      "Previous KM": t.startOdometer,
      "Current KM": t.endOdometer,
      "Actual KM": t.actualKm,
      "Diesel (L)": t.dieselLitres,
      "Route Income (₹)": t.routeIncome,
      "DPKM (km/L)": t.dpkm,
      "IPKM (₹/km)": t.ipkm,
      "Oil Category": t.oilCategory || "NO",
      "Oil Type": t.oilType || "NO",
      "Oil Qty (L)": t.oilQuantityUsed || 0,
    }));
    exportToExcel(exportData, "fleetwise-daily-transactions", "Trips");
    showToast("Daily transactions transferred to Excel");
  };

  const totalKmToday = trips.reduce((sum, t) => sum + t.actualKm, 0);
  const totalDieselToday = trips.reduce((sum, t) => sum + t.dieselLitres, 0);
  const totalIncomeToday = trips.reduce((sum, t) => sum + t.routeIncome, 0);

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} onSearch={(q) => setQuery(q)} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">REGULAR BUS TRANSACTIONS</div>
              <h2>Regular Bus Transaction Details</h2>
              <p>
                Manually enter each bus transaction — route is selected per entry, never permanently
                assigned to a bus.
              </p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("km")}
              >
                ＋ Add transaction
              </button>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Transfer to Excel
              </button>
            </div>
          </div>

          <div className="sectionnote">
            <b>Client workflow:</b> Choose the bus, driver, conductor, route and route time manually
            for every transaction. Route KM, previous/current odometer, diesel, route income and oil
            top-up are transaction-level fields. No fixed bus-route assignment is used.
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Transactions logged"
              value={trips.length}
              foot="Recorded in database"
              icon="▤"
              iconCls="i-blue"
            />
            <StatsCard
              title="KM recorded today"
              value={fmt(totalKmToday)}
              foot="Calculated from odometer readings"
              icon="↗"
              iconCls="i-green"
            />
            <StatsCard
              title="Diesel logged today"
              value={`${fmt(totalDieselToday)} L`}
              foot="Manually entered per trip"
              icon="⛽"
              iconCls="i-amber"
            />
            <StatsCard
              title="Route income today"
              value={`₹${fmt(totalIncomeToday)}`}
              foot="Manually entered per transaction"
              icon="₹"
              iconCls="i-red"
            />
          </div>

          {/* Main Table Card */}
          <div className="card tablecard">
            <div className="tablehead">
              <div>
                <h3>Transaction register</h3>
                <p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: "11px" }}>
                  Search, update, print or export transaction records
                </p>
              </div>
              <div className="tabletools">
                <input
                  className="filter"
                  placeholder="Search bus, driver, route..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button className="btn secondary" onClick={() => window.print()}>
                  ⎙ Print
                </button>
              </div>
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Transaction date</th>
                    <th>Bus / Driver</th>
                    <th>Conductor</th>
                    <th>Route / time</th>
                    <th>Route KM</th>
                    <th>Previous KM</th>
                    <th>Current KM</th>
                    <th>Diesel</th>
                    <th>Route income</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map((t) => (
                    <tr key={t.id}>
                      <td>{fmtDate(t.tripDate)}</td>
                      <td>
                        <b>{t.busNumber}</b>
                        <small style={{ display: "block", color: "#8d99aa", marginTop: "4px" }}>
                          {t.driverName}
                        </small>
                      </td>
                      <td>{t.conductorName || "—"}</td>
                      <td>
                        {t.routeName}
                        <small style={{ display: "block", color: "#8d99aa", marginTop: "4px" }}>
                          {t.routeTime || "Time not entered"}
                        </small>
                      </td>
                      <td>{t.routeKm ? `${t.routeKm} km` : "—"}</td>
                      <td>{fmt(t.startOdometer)}</td>
                      <td>{fmt(t.endOdometer)}</td>
                      <td>{t.dieselLitres} L</td>
                      <td>
                        <b>₹{fmt(t.routeIncome)}</b>
                        <small style={{ display: "block", color: "#14835b", marginTop: "2px" }}>
                          {t.dpkm ? `${t.dpkm} km/L` : ""}
                        </small>
                      </td>
                      <td>
                        <div className="rowactions">
                          <button
                            className="mini"
                            onClick={() =>
                              showToast(
                                `Transaction ${t.transactionNo} details: Actual KM = ${t.actualKm}, DPKM = ${t.dpkm} km/L, IPKM = ₹${t.ipkm}/km`
                              )
                            }
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {trips.length === 0 && (
                    <tr>
                      <td colSpan={10} style={{ textAlign: "center", padding: "40px" }}>
                        No transactions found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Lower Two-Column Grid: Oil Info & Maintenance Reports */}
          <div className="grid twocol">
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Oil top-up information</h3>
                  <p>Captured as part of the transaction form and linked to inventory</p>
                </div>
              </div>
              <div className="grid threecol">
                {[
                  { title: "Oil category", desc: "Engine oil, Gear oil, NO", icon: "▤" },
                  { title: "Oil type", desc: "15W-40, 20W-40 specification", icon: "◉" },
                  { title: "Available oil", desc: "Live balance in stores", icon: "▰" },
                  { title: "Oil quantity", desc: "Deducted atomically from ledger", icon: "＋" },
                ].map((x, i) => (
                  <div className="alert" key={i}>
                    <div className="alertico i-blue">{x.icon}</div>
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
                  <h3>Regular maintenance reports</h3>
                  <p>Filter report type and report-wise view</p>
                </div>
              </div>
              <div className="formgrid">
                <div className="field">
                  <label>Report type</label>
                  <select>
                    <option>All transactions</option>
                    <option>Bus-wise</option>
                    <option>Driver-wise</option>
                    <option>Route-wise</option>
                    <option>Oil top-up</option>
                  </select>
                </div>
                <div className="field">
                  <label>Report wise</label>
                  <select>
                    <option>Current period</option>
                    <option>Daily</option>
                    <option>Monthly</option>
                    <option>Custom date range</option>
                  </select>
                </div>
              </div>
              <div className="formactions" style={{ justifyContent: "flex-start" }}>
                <button
                  className="btn primary"
                  onClick={() => showToast("Filtered maintenance report displayed for recorded data")}
                >
                  Show report
                </button>
                <button className="btn secondary" onClick={() => window.print()}>
                  Print
                </button>
                <button className="btn secondary" onClick={handleExport}>
                  Transfer to Excel
                </button>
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

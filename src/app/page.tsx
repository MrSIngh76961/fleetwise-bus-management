"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { UsageBarChart } from "@/components/charts/UsageBarChart";
import { AvailabilityDonut } from "@/components/charts/AvailabilityDonut";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { fmt } from "@/lib/utils/formatters";
import { BusRecord, SessionUser } from "@/lib/types";

export default function DashboardPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [kpis, setKpis] = useState({
    totalFleet: 25,
    activeBuses: 22,
    availableBuses: 5,
    maintenanceBuses: 3,
    inactiveBuses: 2,
    todayKm: 1485,
    todayDiesel: 117,
    todayIncome: 50700,
    openMaintenance: 4,
    dueWithin7Days: 2,
    complianceAlerts: 6,
    lowStockAlerts: 2,
  });
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const loadData = () => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      });

    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        if (d.kpis) setKpis(d.kpis);
        if (d.recentBuses) setBuses(d.recentBuses);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="app">
      <Sidebar complianceCount={kpis.complianceAlerts} />

      <main className="main">
        <Topbar user={user} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">FLEETWISE OPERATIONS</div>
              <h2>Fleet overview</h2>
              <p>Your daily bus operations, maintenance health and compliance at a glance.</p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("km")}
              >
                ＋ Add daily KM
              </button>
              <button
                className="btn secondary"
                onClick={() => setActiveModal("bus")}
              >
                ＋ Add vehicle
              </button>
            </div>
          </div>

          {/* Top 4 KPI Stat Cards */}
          <div className="grid stats">
            <StatsCard
              title="Total fleet"
              value={kpis.totalFleet}
              foot={
                <>
                  <span className="up">● {kpis.activeBuses} active</span> · {kpis.maintenanceBuses} in service
                </>
              }
              icon="▰"
              iconCls="i-blue"
            />
            <StatsCard
              title="KM recorded today"
              value={fmt(kpis.todayKm)}
              foot={
                <>
                  <span className="up">↑ 8.4%</span> vs last week
                </>
              }
              icon="↗"
              iconCls="i-green"
            />
            <StatsCard
              title="Maintenance due"
              value={String(kpis.openMaintenance).padStart(2, "0")}
              foot={`${kpis.dueWithin7Days} due within 7 days`}
              icon="⚙"
              iconCls="i-amber"
            />
            <StatsCard
              title="Compliance alerts"
              value={String(kpis.complianceAlerts).padStart(2, "0")}
              foot="3 expiry dates this month"
              icon="◷"
              iconCls="i-red"
            />
          </div>

          {/* Row 1: Charts (Usage + Availability) */}
          <div className="grid twocol">
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Fleet usage</h3>
                  <p>Daily distance & operating activity · last 12 days</p>
                </div>
                <select
                  className="filter"
                  onChange={() => showToast("Chart range updated")}
                >
                  <option>Last 12 days</option>
                  <option>This month</option>
                  <option>Last month</option>
                </select>
              </div>
              <UsageBarChart />
            </div>

            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Fleet availability</h3>
                  <p>Current vehicle status</p>
                </div>
                <Link href="/buses" className="linkbtn">
                  View fleet ↗
                </Link>
              </div>
              <AvailabilityDonut
                total={kpis.totalFleet}
                onRoute={kpis.activeBuses}
                available={kpis.availableBuses}
                maintenance={kpis.maintenanceBuses}
                inactive={kpis.inactiveBuses}
              />
            </div>
          </div>

          {/* Row 2: Priority alerts & Popular routes */}
          <div className="grid twocol">
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Priority alerts</h3>
                  <p>Items that need attention soon</p>
                </div>
                <Link href="/compliance" className="linkbtn">
                  All alerts ↗
                </Link>
              </div>
              <div className="alertlist">
                <div className="alert">
                  <div className="alertico i-red">◷</div>
                  <div style={{ flex: 1 }}>
                    <strong>Fitness certificate expiring</strong>
                    <p>RJ-22-PA-1176 · expires 25 Oct 2026</p>
                    <time>12 days remaining</time>
                  </div>
                  <span className="pill p-red">Urgent</span>
                </div>

                <div className="alert">
                  <div className="alertico i-amber">⚙</div>
                  <div style={{ flex: 1 }}>
                    <strong>Engine oil service approaching</strong>
                    <p>RJ-22-PA-2091 · planned at 227,000 km</p>
                    <time>Current odometer: 226,810 km</time>
                  </div>
                  <span className="pill p-amber">190 km</span>
                </div>

                <div className="alert">
                  <div className="alertico i-blue">▤</div>
                  <div style={{ flex: 1 }}>
                    <strong>Oil filter stock below minimum</strong>
                    <p>12 pieces remaining · reorder threshold 15</p>
                    <time>Stores & maintenance</time>
                  </div>
                  <span className="pill p-red">Reorder</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Popular routes</h3>
                  <p>Recorded activity today</p>
                </div>
                <Link href="/routes" className="linkbtn">
                  Manage routes ↗
                </Link>
              </div>
              <div className="routecards">
                <div className="route">
                  <div className="routebadge">R-01</div>
                  <div className="routeinfo">
                    <b>Phaalna → Jodhpur</b>
                    <small>7 buses operating · 4 trips logged today</small>
                  </div>
                  <div className="routekm">
                    540 km<small>total today</small>
                  </div>
                </div>

                <div className="route">
                  <div className="routebadge">R-02</div>
                  <div className="routeinfo">
                    <b>Phaalna → Mughalsar</b>
                    <small>5 buses operating · 3 trips logged today</small>
                  </div>
                  <div className="routekm">
                    420 km<small>total today</small>
                  </div>
                </div>

                <div className="route">
                  <div className="routebadge">R-03</div>
                  <div className="routeinfo">
                    <b>Sadri → Jodhpur</b>
                    <small>4 buses operating · 3 trips logged today</small>
                  </div>
                  <div className="routekm">
                    360 km<small>total today</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 3: Fleet status table */}
          <div className="card tablecard">
            <div className="tablehead">
              <div>
                <h3>Fleet status</h3>
                <p style={{ margin: "5px 0 0", color: "var(--muted)", fontSize: "11px" }}>
                  A quick view of vehicles that need attention
                </p>
              </div>
              <Link href="/buses" className="linkbtn">
                View all vehicles ↗
              </Link>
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
                  {buses.slice(0, 5).map((b) => (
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
                      <td>{b.usualRoute || "FALNA - JODHPUR"}</td>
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
                            onClick={() => showToast(`Vehicle profile opened for ${b.busNumber}`)}
                          >
                            View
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

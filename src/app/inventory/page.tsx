"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { StatsCard } from "@/components/ui/StatsCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { ActionModals } from "@/components/modals/ActionModals";
import { useToast } from "@/components/ui/Toast";
import { fmtDate, exportToCSV } from "@/lib/utils/formatters";
import { InventoryItemRecord, StockMovementRecord, SessionUser } from "@/lib/types";

export default function InventoryPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [items, setItems] = useState<InventoryItemRecord[]>([]);
  const [movements, setMovements] = useState<StockMovementRecord[]>([]);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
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
    if (categoryFilter) params.set("category", categoryFilter);

    fetch(`/api/inventory?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.items) setItems(d.items);
        if (d.movements) setMovements(d.movements);
      })
      .catch(() => {});
  }, [query, categoryFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleExport = () => {
    const exportData = items.map((i) => ({
      SKU: i.sku,
      "Part Name": i.name,
      Category: i.category,
      "Available Stock": `${i.currentStock} ${i.unit}`,
      "Reorder Threshold": `${i.minStockLevel} ${i.unit}`,
      Supplier: i.supplier || "—",
      "Unit Cost (₹)": i.unitCost,
      Location: i.location || "Stores Bay",
    }));
    exportToCSV(exportData, "fleetwise-stores-inventory");
    showToast("Inventory list exported to CSV");
  };

  const lowStockCount = items.filter((i) => i.currentStock <= i.minStockLevel).length;

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} onSearch={(q) => setQuery(q)} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">WORKSHOP & STORES</div>
              <h2>Stores & parts inventory</h2>
              <p>
                One operational panel for stock receiving, parts issue, service consumption and purchase
                requests.
              </p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={() => setActiveModal("stock")}
              >
                ＋ Add stock / purchase
              </button>
              <button
                className="btn secondary"
                onClick={() => setActiveModal("issuePart")}
              >
                ＋ Issue part
              </button>
              <button className="btn secondary" onClick={handleExport}>
                ⇩ Export CSV
              </button>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid stats">
            <StatsCard
              title="Active part items"
              value={items.length}
              foot="In inventory catalogue"
              icon="▤"
              iconCls="i-blue"
            />
            <StatsCard
              title="Low stock alerts"
              value={lowStockCount}
              foot="Reorder threshold reached"
              icon="◷"
              iconCls="i-red"
            />
            <StatsCard
              title="Stock valuation"
              value="₹2.84L"
              foot="Current asset balance"
              icon="₹"
              iconCls="i-green"
            />
            <StatsCard
              title="Pending purchase"
              value="03"
              foot="Requests awaiting approval"
              icon="⇄"
              iconCls="i-amber"
            />
          </div>

          <div className="sectionnote">
            <b>Linked to maintenance & daily trips:</b> when a service job consumes a part or a daily trip
            tops up oil, stock automatically reduces in the ledger. Negative stock is prevented and items
            reaching reorder thresholds display in the dashboard alerts.
          </div>

          {/* Table Card */}
          <div className="card tablecard">
            <div className="tablehead">
              <h3>Parts catalogue</h3>
              <div className="tabletools">
                <input
                  className="filter"
                  placeholder="Search part / SKU..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <select
                  className="filter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">All categories</option>
                  <option value="LUBRICANTS">Lubricants</option>
                  <option value="FILTERS">Filters</option>
                  <option value="BRAKES">Brakes</option>
                  <option value="ELECTRICAL">Electrical</option>
                </select>
              </div>
            </div>

            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Part / SKU</th>
                    <th>Category</th>
                    <th>Available stock</th>
                    <th>Reorder level</th>
                    <th>Supplier</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="buscell">
                          <div className="busicon">▤</div>
                          <div>
                            <b>{s.name}</b>
                            <small>{s.sku}</small>
                          </div>
                        </div>
                      </td>
                      <td>{s.category}</td>
                      <td>
                        <b>{s.currentStock} {s.unit}</b>
                      </td>
                      <td>{s.minStockLevel} {s.unit}</td>
                      <td>{s.supplier || "Marwar Auto Spares"}</td>
                      <td>
                        {s.currentStock <= s.minStockLevel ? (
                          <StatusPill status="LOW_STOCK" />
                        ) : (
                          <StatusPill status="AVAILABLE" />
                        )}
                      </td>
                      <td>
                        <button
                          className="mini"
                          onClick={() => setActiveModal("issuePart")}
                        >
                          Issue part
                        </button>
                      </td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: "center", padding: "40px" }}>
                        No inventory items found.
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
                  <h3>Purchase & receiving flow</h3>
                  <p>Keep supplier and invoice history attached</p>
                </div>
              </div>
              <div className="alertlist">
                {[
                  "Purchase request created against low-stock alert",
                  "Operations manager review & purchase approval",
                  "Goods received against GST invoice & verified",
                  "Quantity, batch and unit cost entered into ledger",
                  "Inventory stock updated; low-stock alert cleared automatically",
                ].map((x, i) => (
                  <div className="alert" key={i}>
                    <div className="alertico i-blue">{i + 1}</div>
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
                  <h3>Latest stock movements</h3>
                  <p>Live inventory transaction ledger</p>
                </div>
              </div>
              <div className="routecards">
                {movements.map((m) => (
                  <div className="route" key={m.id}>
                    <div
                      className="routebadge"
                      style={{
                        background: m.quantity > 0 ? "#e6f8f1" : "#ffeaec",
                        color: m.quantity > 0 ? "#14835b" : "#bf3e49",
                      }}
                    >
                      {m.quantity > 0 ? "IN" : "OUT"}
                    </div>
                    <div className="routeinfo">
                      <b>{m.itemName}</b>
                      <small>
                        {m.notes || m.type} · {fmtDate(m.createdAt)}
                      </small>
                    </div>
                    <span
                      className={`pill ${m.quantity > 0 ? "p-green" : "p-red"}`}
                    >
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </span>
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

"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { useToast } from "@/components/ui/Toast";
import { SessionUser, SystemSettingsConfig } from "@/lib/types";

export default function SettingsPage() {
  const { showToast } = useToast();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [settings, setSettings] = useState<SystemSettingsConfig>({
    engineOilIntervalKm: 50000,
    serviceReminderKm: 1000,
    insuranceReminderDays: 30,
    fitnessReminderDays: 30,
    permitReminderDays: 30,
    licenceReminderDays: 30,
    lowStockRule: "AT_OR_BELOW",
    ipkmFormula: "GROSS_OVER_KM",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) setUser(d.user);
      });

    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
      });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Operational settings saved successfully");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save settings";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Topbar user={user} />

        <section className="content">
          <div className="pagehead">
            <div>
              <div className="eyebrow">SYSTEM & SECURITY</div>
              <h2>System settings</h2>
              <p>Configure service intervals, reminder timing, roles and data preferences.</p>
            </div>
            <div className="actions">
              <button
                className="btn primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? "Saving..." : "Save settings"}
              </button>
            </div>
          </div>

          <div className="grid twocol">
            {/* Service Interval Rules */}
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Service interval rules</h3>
                  <p>Configure maintenance intervals and reminder triggers</p>
                </div>
              </div>

              <div className="formgrid">
                <div className="field">
                  <label>Engine oil + filter interval (KM)</label>
                  <input
                    type="number"
                    value={settings.engineOilIntervalKm}
                    onChange={(e) =>
                      setSettings({ ...settings, engineOilIntervalKm: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="field">
                  <label>Reminder before service (KM)</label>
                  <input
                    type="number"
                    value={settings.serviceReminderKm}
                    onChange={(e) =>
                      setSettings({ ...settings, serviceReminderKm: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="field">
                  <label>Insurance reminder threshold (days)</label>
                  <input
                    type="number"
                    value={settings.insuranceReminderDays}
                    onChange={(e) =>
                      setSettings({ ...settings, insuranceReminderDays: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="field">
                  <label>Fitness / permit reminder threshold (days)</label>
                  <input
                    type="number"
                    value={settings.fitnessReminderDays}
                    onChange={(e) =>
                      setSettings({ ...settings, fitnessReminderDays: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="field">
                  <label>Licence reminder threshold (days)</label>
                  <input
                    type="number"
                    value={settings.licenceReminderDays}
                    onChange={(e) =>
                      setSettings({ ...settings, licenceReminderDays: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="field">
                  <label>Low stock alert rule</label>
                  <select
                    value={settings.lowStockRule}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        lowStockRule: e.target.value as "AT_OR_BELOW" | "BELOW_ONLY",
                      })
                    }
                  >
                    <option value="AT_OR_BELOW">At or below reorder level</option>
                    <option value="BELOW_ONLY">Below reorder level only</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Roles & Permissions */}
            <div className="card">
              <div className="cardhead">
                <div>
                  <h3>Roles & permissions</h3>
                  <p>Configured role-based access control matrix</p>
                </div>
              </div>

              <div className="alertlist">
                <div className="alert">
                  <div className="alertico i-blue">♙</div>
                  <div>
                    <strong>Admin</strong>
                    <p>All modules, users, permissions, system settings, approvals and reports.</p>
                  </div>
                </div>

                <div className="alert">
                  <div className="alertico i-green">⇄</div>
                  <div>
                    <strong>Fleet / Operations Manager</strong>
                    <p>
                      Vehicles, routes, daily KM, drivers, conductors, compliance, maintenance
                      approvals and analytics.
                    </p>
                  </div>
                </div>

                <div className="alert">
                  <div className="alertico i-amber">⚙</div>
                  <div>
                    <strong>Maintenance & Stores Staff</strong>
                    <p>
                      Work orders, service history, parts receiving/issue, stock ledger and purchase
                      requests.
                    </p>
                  </div>
                </div>

                <div className="alert">
                  <div className="alertico i-blue">◉</div>
                  <div>
                    <strong>Audit Logging & Attributions</strong>
                    <p>
                      All creations, updates, odometer corrections, and stock deductions are
                      stamped with user and timestamp.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

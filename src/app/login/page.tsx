"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Bus,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Gauge,
  Loader2,
  Lock,
  Package,
  Route,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [role, setRole] = useState("Admin");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          password,
          demoRole: role,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to sign in");
      }

      showToast(`Welcome to FleetWise — ${role} view`);
      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setUsername("admin");
    setPassword("admin123");
    setErrorMsg("");
  };

  return (
    <div className="login-page">
      {/* Full-Bleed HD Background Image + Atmospheric Overlay */}
      <div className="login-bg-media" aria-hidden="true">
        <Image
          src="/images/login-bg.jpg"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="login-bg-img"
        />
        <div className="login-bg-overlay" />
      </div>

      <div className="login-shell">
        {/* Left Editorial Fleet Showcase */}
        <section className="login-hero">
          <div className="login-brand-row">
            <div className="login-brand">
              <div className="brandmark">F</div>
              <div>
                <div className="login-brand-title">FleetWise</div>
                <small className="login-brand-sub">BUS OPERATIONS</small>
              </div>
            </div>

            <div className="login-live-pill">
              <span className="login-live-dot" />
              25-BUS FLEET CONSOLE
            </div>
          </div>

          <h1>
            Command every
            <br />
            mile with <span className="login-hero-accent">precision.</span>
          </h1>

          <p className="login-hero-copy">
            A unified operations workspace for vehicle readiness, daily kilometres,
            diesel efficiency, RTO compliance, and workshop stores engineered for
            real-time fleet control.
          </p>

          <div className="login-metrics-strip">
            <div className="login-metric-card">
              <div className="login-metric-head">
                <Bus size={14} />
                FLEET REGISTER
              </div>
              <div className="login-metric-value">25 Coaches</div>
              <div className="login-metric-label">Live vehicle status</div>
            </div>

            <div className="login-metric-card">
              <div className="login-metric-head">
                <Gauge size={14} />
                EFFICIENCY
              </div>
              <div className="login-metric-value">DPKM &amp; IPKM</div>
              <div className="login-metric-label">Per-trip analytics</div>
            </div>

            <div className="login-metric-card">
              <div className="login-metric-head">
                <ShieldCheck size={14} />
                COMPLIANCE
              </div>
              <div className="login-metric-value">30 / 15 / 7d</div>
              <div className="login-metric-label">Permit &amp; PUC alerts</div>
            </div>
          </div>

          <div className="featurechips">
            <span>
              <Wrench size={13} />
              Service intervals
            </span>
            <span>
              <Route size={13} />
              Dynamic route ledger
            </span>
            <span>
              <Package size={13} />
              Lubricants &amp; stores
            </span>
            <span>
              <FileSpreadsheet size={13} />
              Excel &amp; audit exports
            </span>
          </div>
        </section>

        {/* Right Floating Frosted Glass Login Card */}
        <section className="login-panel">
          <div className="login-card">
            <div className="login-eyebrow">
              <ShieldCheck size={12} />
              FLEET OPERATIONS WORKSPACE
            </div>

            <h2>Welcome back</h2>
            <p className="login-card-sub">
              Sign in to access your FleetWise bus management workspace.
            </p>

            {errorMsg && (
              <div className="login-error" role="alert">
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="login-field">
                <label htmlFor="loginuser">Username</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon">
                    <User size={16} />
                  </span>
                  <input
                    id="loginuser"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="loginpass">Password</label>
                <div className="login-input-wrap">
                  <span className="login-input-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    id="loginpass"
                    type={showPassword ? "text" : "password"}
                    className="has-toggle"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="login-field">
                <label>Workspace Role</label>
                <div className="login-role-grid" role="radiogroup" aria-label="Workspace Role">
                  {[
                    {
                      value: "Admin",
                      short: "Admin",
                      hint: "Full control",
                      icon: <ShieldCheck size={14} />,
                    },
                    {
                      value: "Fleet / Operations Manager",
                      short: "Operations",
                      hint: "Trips & fleet",
                      icon: <Bus size={14} />,
                    },
                    {
                      value: "Maintenance & Stores Staff",
                      short: "Workshop",
                      hint: "Jobs & stores",
                      icon: <Wrench size={14} />,
                    },
                  ].map((r) => {
                    const active = role === r.value;
                    return (
                      <button
                        key={r.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        className={`login-role-pill ${active ? "active" : ""}`}
                        onClick={() => setRole(r.value)}
                      >
                        <span className="login-role-ico">{r.icon}</span>
                        <span className="login-role-meta">
                          <b>{r.short}</b>
                          <small>{r.hint}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    Sign in to workspace
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="loginhint">
              <div className="loginhint-top">
                <b>Access Credentials</b>
                <button
                  type="button"
                  className="login-demo-fill"
                  onClick={fillDemoCredentials}
                >
                  Fill demo
                </button>
              </div>
              Username: <code>admin</code> &nbsp;·&nbsp; Password:{" "}
              <code>admin123</code>
              <br />
              Choose any role above to preview its permissions and dashboard.
            </div>

            <div className="loginfoot">
              FLEETWISE · BUS OPERATIONS MANAGEMENT PLATFORM · 2026
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

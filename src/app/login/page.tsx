"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [role, setRole] = useState("Admin");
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

  return (
    <div className="login">
      {/* Visual Left Banner */}
      <section className="loginvisual">
        <div className="brand">
          <div className="brandmark">F</div>
          <div>
            <h1 style={{ fontSize: "17px", letterSpacing: 0, margin: 0 }}>FleetWise</h1>
            <small
              style={{
                display: "block",
                color: "#91a7c3",
                fontSize: "10px",
                letterSpacing: "1.6px",
                marginTop: "4px",
              }}
            >
              BUS OPERATIONS
            </small>
          </div>
        </div>

        <h1>
          Keep every bus
          <br />
          running <span style={{ color: "#70e0db" }}>smarter.</span>
        </h1>

        <p>
          A connected operations workspace for vehicle maintenance, daily kilometres,
          compliance and stores — built around your fleet&apos;s day-to-day work.
        </p>

        <div className="featurechips">
          <span>◷ Service reminders</span>
          <span>↗ Daily KM tracking</span>
          <span>▤ Parts & stores</span>
          <span>▧ Fleet reports</span>
        </div>
      </section>

      {/* Login Form Right Panel */}
      <section className="loginpanel">
        <div className="loginbox">
          <div className="eyebrow">FLEET OPERATIONS PLATFORM</div>
          <h2>Welcome back</h2>
          <p>Sign in to access your FleetWise bus management workspace.</p>

          {errorMsg && (
            <div
              style={{
                background: "#ffeaec",
                color: "#dc5360",
                padding: "10px 14px",
                borderRadius: "10px",
                fontSize: "12px",
                marginBottom: "16px",
                fontWeight: 600,
              }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="field" style={{ marginBottom: "15px" }}>
              <label>Username</label>
              <input
                id="loginuser"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>

            <div className="field" style={{ marginBottom: "15px" }}>
              <label>Password</label>
              <input
                id="loginpass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <div className="field" style={{ marginBottom: "15px" }}>
              <label>Role</label>
              <select
                id="loginrole"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="Admin">Admin</option>
                <option value="Fleet / Operations Manager">Fleet / Operations Manager</option>
                <option value="Maintenance & Stores Staff">Maintenance & Stores Staff</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn primary"
              disabled={loading}
              style={{ width: "100%", justifyContent: "center", marginTop: "10px", padding: "13px" }}
            >
              {loading ? "Authenticating..." : "Sign in to workspace"} <span>→</span>
            </button>
          </form>

          <div className="loginhint">
            <b>Access Credentials</b>
            <br />
            Username: <code>admin</code> / Password: <code>admin123</code>
            <br />
            Select any role from the dropdown to experience its corresponding permissions and view.
          </div>

          <div className="loginfoot">
            FLEETWISE · BUS OPERATIONS MANAGEMENT PLATFORM · 2026
          </div>
        </div>
      </section>
    </div>
  );
}

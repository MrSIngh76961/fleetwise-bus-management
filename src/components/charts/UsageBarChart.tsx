"use client";

import React, { useState } from "react";

interface UsageBarChartProps {
  data?: Array<{ label: string; km: number; diesel: number }>;
}

export function UsageBarChart({ data }: UsageBarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const defaultData = [
    { label: "M", km: 48, diesel: 16 },
    { label: "T", km: 62, diesel: 20 },
    { label: "W", km: 55, diesel: 18 },
    { label: "T", km: 79, diesel: 26 },
    { label: "F", km: 66, diesel: 22 },
    { label: "S", km: 87, diesel: 29 },
    { label: "S", km: 73, diesel: 24 },
    { label: "M", km: 94, diesel: 31 },
    { label: "T", km: 70, diesel: 23 },
    { label: "W", km: 82, diesel: 27 },
    { label: "T", km: 62, diesel: 21 },
    { label: "F", km: 90, diesel: 30 },
  ];

  const chartData = data || defaultData;

  return (
    <div>
      <div
        style={{
          height: "205px",
          display: "flex",
          alignItems: "flex-end",
          gap: "13px",
          padding: "10px 5px 0",
          borderBottom: "1px solid var(--line)",
          background: "repeating-linear-gradient(to bottom, transparent 0, transparent 49px, #edf1f7 50px)",
        }}
      >
        {chartData.map((v, i) => {
          const isSecondary = i % 3 === 1;
          const heightPercent = v.km;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                flexDirection: "column",
                gap: "8px",
                position: "relative",
              }}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {hoveredIdx === i && (
                <div
                  style={{
                    position: "absolute",
                    top: "10px",
                    background: "#172a43",
                    color: "#fff",
                    fontSize: "10px",
                    padding: "4px 8px",
                    borderRadius: "6px",
                    whiteSpace: "nowrap",
                    zIndex: 10,
                    pointerEvents: "none",
                  }}
                >
                  {v.km * 16} km / {v.diesel * 4} L
                </div>
              )}
              <div
                style={{
                  width: "min(29px, 70%)",
                  borderRadius: "8px 8px 3px 3px",
                  background: isSecondary
                    ? "linear-gradient(180deg, #5ce0cf, #21b5bd)"
                    : "linear-gradient(180deg, #53a4ff, #356df3)",
                  height: `${heightPercent}%`,
                  transition: "transform 0.2s, filter 0.2s",
                  cursor: "pointer",
                  transform: hoveredIdx === i ? "scaleX(1.12)" : "scaleX(1)",
                  filter: hoveredIdx === i ? "brightness(1.1)" : "none",
                }}
              />
              <div
                style={{
                  fontSize: "10px",
                  color: "var(--muted)",
                  paddingBottom: "8px",
                  fontWeight: 600,
                }}
              >
                {v.label}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: "flex",
          gap: "17px",
          color: "var(--muted)",
          fontSize: "10px",
          marginTop: "14px",
          fontWeight: 700,
        }}
      >
        <span style={{ display: "flex", alignItems: "center" }}>
          <span
            style={{
              display: "inline-block",
              width: "7px",
              height: "7px",
              borderRadius: "3px",
              background: "var(--blue)",
              marginRight: "6px",
            }}
          />
          Daily KM recorded
        </span>
        <span style={{ display: "flex", alignItems: "center" }}>
          <span
            style={{
              display: "inline-block",
              width: "7px",
              height: "7px",
              borderRadius: "3px",
              background: "var(--cyan)",
              marginRight: "6px",
            }}
          />
          Diesel consumption
        </span>
      </div>
    </div>
  );
}

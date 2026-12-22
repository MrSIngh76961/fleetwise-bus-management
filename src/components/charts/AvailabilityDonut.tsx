import React from "react";

interface AvailabilityDonutProps {
  total: number;
  onRoute: number;
  available: number;
  maintenance: number;
  inactive: number;
}

export function AvailabilityDonut({
  total = 25,
  onRoute = 15,
  available = 5,
  maintenance = 3,
  inactive = 2,
}: AvailabilityDonutProps) {
  const safeTotal = Math.max(total, 1);
  const p1 = Math.round((onRoute / safeTotal) * 100);
  const p2 = p1 + Math.round((available / safeTotal) * 100);
  const p3 = p2 + Math.round((maintenance / safeTotal) * 100);

  const conicStyle = {
    background: `conic-gradient(#356df3 0 ${p1}%, #25bac4 ${p1}% ${p2}%, #f1b54b ${p2}% ${p3}%, #e7edf5 ${p3}% 100%)`,
  };

  return (
    <div className="donutwrap">
      <div className="donut" style={conicStyle} data-label={`${total}\nBuses`} />
      <div className="donutlegend">
        <div>
          <span className="dot" style={{ background: "#356df3" }}></span>
          On route <b>{onRoute}</b>
        </div>
        <div>
          <span className="dot" style={{ background: "#25bac4" }}></span>
          Available <b>{available}</b>
        </div>
        <div>
          <span className="dot" style={{ background: "#f1b54b" }}></span>
          Maintenance <b>{maintenance}</b>
        </div>
        <div>
          <span className="dot" style={{ background: "#e7edf5" }}></span>
          Inactive <b>{inactive}</b>
        </div>
      </div>
    </div>
  );
}

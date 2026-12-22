"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { BusRecord, DriverRecord, ConductorRecord, RouteRecord, InventoryItemRecord } from "@/lib/types";

interface ActionModalsProps {
  activeModal: string | null;
  onClose: () => void;
  onSuccess: () => void;
  targetItem?: BusRecord | DriverRecord | RouteRecord | Record<string, unknown> | null;
}

export function ActionModals({ activeModal, onClose, onSuccess, targetItem }: ActionModalsProps) {
  const { showToast } = useToast();
  const [buses, setBuses] = useState<BusRecord[]>([]);
  const [drivers, setDrivers] = useState<DriverRecord[]>([]);
  const [conductors, setConductors] = useState<ConductorRecord[]>([]);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItemRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Form states for Trip Modal
  const [fDate, setFDate] = useState("2026-10-13");
  const [fBus, setFBus] = useState("");
  const [fDriver, setFDriver] = useState("");
  const [fConductor, setFConductor] = useState("");
  const [fRouteName, setFRouteName] = useState("");
  const [fRouteTime, setFRouteTime] = useState("");
  const [fRouteKm, setFRouteKm] = useState(0);
  const [fStartOdo, setFStartOdo] = useState<number | "">("");
  const [fEndOdo, setFEndOdo] = useState<number | "">("");
  const [fDiesel, setFDiesel] = useState(0);
  const [fIncome, setFIncome] = useState(0);
  const [fOilCategory, setFOilCategory] = useState("NO");
  const [fOilType, setFOilType] = useState("NO");
  const [fOilAvailable] = useState(68);
  const [fOilQty, setFOilQty] = useState(0);
  const [fNotes, setFNotes] = useState("");

  // Form states for Bus Modal
  const [busNo, setBusNo] = useState("");
  const [busModel, setBusModel] = useState("");
  const [busOdo, setBusOdo] = useState(0);
  const [busStatus, setBusStatus] = useState("AVAILABLE");
  const [busDriver, setBusDriver] = useState("");

  // Form states for Maintenance Modal
  const [mTask, setMTask] = useState("");
  const [mDue, setMDue] = useState("2026-10-20");
  const [mOdo, setMOdo] = useState<number | "">("");
  const [mParts, setMParts] = useState("");
  const [mInterval, setMInterval] = useState(50000);

  // Form states for Stock Modal
  const [sName, setSName] = useState("");
  const [sSku, setSSku] = useState("");
  const [sCat, setSCat] = useState("LUBRICANTS");
  const [sQty, setSQty] = useState(1);
  const [sUnit, setSUnit] = useState("L");
  const [sMin, setSMin] = useState(5);
  const [sSupplier, setSSupplier] = useState("");
  const [sInvoice, setSInvoice] = useState("");

  // Form states for Issue Parts Modal
  const [issueItemId, setIssueItemId] = useState("");
  const [issueQty, setIssueQty] = useState(1);
  const [issueRef, setIssueRef] = useState("");
  const [issueNotes, setIssueNotes] = useState("");

  // Form states for Compliance Modal
  const [compEntity, setCompEntity] = useState("");
  const [compType, setCompType] = useState("INSURANCE");
  const [compDocNo, setCompDocNo] = useState("");
  const [compExpiry, setCompExpiry] = useState("2027-10-25");
  const [compNotes, setCompNotes] = useState("");

  // Form states for Incident Modal
  const [incBus, setIncBus] = useState("");
  const [incDriver, setIncDriver] = useState("");
  const [incDate, setIncDate] = useState("2026-10-18");
  const [incDesc, setIncDesc] = useState("");
  const [incCost, setIncCost] = useState(2500);

  // Form states for Route Modal
  const [rId, setRId] = useState("");
  const [rName, setRName] = useState("");
  const [rTime, setRTime] = useState("");
  const [rKm, setRKm] = useState(0);

  // Form states for Driver Modal
  const [dName, setDName] = useState("");
  const [dId, setDId] = useState("");
  const [dFather, setDFather] = useState("");
  const [dDl, setDDl] = useState("");
  const [dExpiry, setDExpiry] = useState("");

  // Form states for Conductor Modal
  const [cName, setCName] = useState("");
  const [cId, setCId] = useState("");

  const loadReferenceData = useCallback(() => {
    fetch("/api/buses")
      .then((r) => r.json())
      .then((d) => {
        if (d.buses) {
          setBuses(d.buses);
          if (d.buses.length > 0) {
            setFBus((prev) => prev || d.buses[0].busNumber);
            setIncBus((prev) => prev || d.buses[0].busNumber);
            setCompEntity((prev) => prev || d.buses[0].busNumber);
            setFStartOdo((prev) => (prev === "" ? d.buses[0].currentOdometer : prev));
            setFEndOdo((prev) => (prev === "" ? d.buses[0].currentOdometer + 150 : prev));
          }
        }
      })
      .catch(() => {});

    fetch("/api/drivers")
      .then((r) => r.json())
      .then((d) => {
        if (d.drivers) {
          setDrivers(d.drivers);
          if (d.drivers.length > 0) {
            setFDriver((prev) => prev || d.drivers[0].fullName);
            setIncDriver((prev) => prev || d.drivers[0].fullName);
          }
        }
      })
      .catch(() => {});

    fetch("/api/conductors")
      .then((r) => r.json())
      .then((d) => {
        if (d.conductors) {
          setConductors(d.conductors);
          if (d.conductors.length > 0) {
            setFConductor((prev) => prev || d.conductors[0].fullName);
          }
        }
      })
      .catch(() => {});

    fetch("/api/routes")
      .then((r) => r.json())
      .then((d) => {
        if (d.routes) {
          setRoutes(d.routes);
          if (d.routes.length > 0) {
            setFRouteName((prev) => prev || d.routes[0].name);
            setFRouteTime((prev) => prev || d.routes[0].defaultTime || "07:30 AM");
            setFRouteKm((prev) => prev || d.routes[0].distanceKm || 280);
          }
        }
      })
      .catch(() => {});

    fetch("/api/inventory")
      .then((r) => r.json())
      .then((d) => {
        if (d.items) {
          setInventoryItems(d.items);
          if (d.items.length > 0) {
            setIssueItemId((prev) => prev || d.items[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (activeModal) {
      loadReferenceData();
    }
  }, [activeModal, loadReferenceData]);

  const handleBusChange = (selectedBusNo: string) => {
    setFBus(selectedBusNo);
    const bus = buses.find((b) => b.busNumber === selectedBusNo);
    if (bus) {
      setFStartOdo(bus.currentOdometer);
      setFEndOdo(bus.currentOdometer + (fRouteKm > 0 ? fRouteKm : 150));
    }
  };

  const handleRouteChange = (selectedRouteName: string) => {
    setFRouteName(selectedRouteName);
    const route = routes.find((r) => r.name === selectedRouteName);
    if (route) {
      setFRouteTime(route.defaultTime || "");
      setFRouteKm(route.distanceKm || 0);
      if (typeof fStartOdo === "number") {
        setFEndOdo(fStartOdo + (route.distanceKm || 0));
      }
    }
  };

  const handleSaveTrip = async () => {
    if (!fBus || fStartOdo === "" || fEndOdo === "") {
      showToast("Please enter valid bus and odometer readings.");
      return;
    }
    if (Number(fEndOdo) < Number(fStartOdo)) {
      showToast("Closing odometer reading cannot be less than opening reading.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripDate: fDate,
          busNumber: fBus,
          driverName: fDriver || drivers[0]?.fullName || "Unassigned",
          conductorName: fConductor,
          routeName: fRouteName || "FALNA - JODHPUR",
          routeTime: fRouteTime,
          routeKm: fRouteKm,
          startOdometer: fStartOdo,
          endOdometer: fEndOdo,
          dieselLitres: fDiesel,
          routeIncome: fIncome,
          oilCategory: fOilCategory,
          oilType: fOilType,
          oilAvailableStock: fOilAvailable,
          oilQuantityUsed: fOilQty,
          notes: fNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const dist = Number(fEndOdo) - Number(fStartOdo);
      showToast(`Trip saved · ${dist.toLocaleString()} km added. Odometer and service indicators updated.`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save trip";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBus = async () => {
    if (!busNo.trim() || !busModel.trim()) {
      showToast("Bus number and model are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/buses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          busNumber: busNo,
          model: busModel,
          currentOdometer: busOdo,
          status: busStatus,
          assignedDriver: busDriver,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`Vehicle ${busNo.toUpperCase()} registered successfully.`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to register vehicle";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMaintenance = async () => {
    if (!mTask.trim()) {
      showToast("Maintenance task description is required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          busNumber: fBus || buses[0]?.busNumber,
          taskTitle: mTask,
          dueDate: mDue,
          dueOdometer: mOdo ? Number(mOdo) : undefined,
          partsRequired: mParts,
          repeatIntervalKm: mInterval,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`Maintenance scheduled for ${fBus || buses[0]?.busNumber}`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to schedule maintenance";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveStock = async () => {
    if (!sName.trim()) {
      showToast("Part name is required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sName,
          sku: sSku,
          category: sCat,
          quantity: sQty,
          unit: sUnit,
          minStockLevel: sMin,
          supplier: sSupplier,
          invoiceNo: sInvoice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`Stock item ${sName} recorded.`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to add stock";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleIssuePart = async () => {
    if (!issueItemId || issueQty <= 0) {
      showToast("Select part and specify quantity to issue.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/inventory/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemId: issueItemId,
          quantity: issueQty,
          referenceType: "WORKSHOP",
          referenceId: issueRef || "WO-DIRECT",
          notes: issueNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast(`Issued ${issueQty} units from stock. Ledger updated.`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to issue part";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCompliance = async () => {
    if (!compEntity || !compExpiry) {
      showToast("Vehicle/Driver and expiry date are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/compliance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityName: compEntity,
          documentType: compType,
          documentNumber: compDocNo,
          expiryDate: compExpiry,
          notes: compNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Compliance document recorded in alert register.");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to record document";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveIncident = async () => {
    if (!incBus || !incDesc.trim()) {
      showToast("Vehicle and description are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleNumber: incBus,
          driverName: incDriver,
          incidentDate: incDate,
          description: incDesc,
          estimatedCost: incCost,
          claimStatus: "PENDING_REVIEW",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Incident and insurance claim recorded.");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to record incident";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRoute = async () => {
    if (!rName.trim() || !rKm) {
      showToast("Route name and distance are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeCode: rId,
          name: rName,
          defaultTime: rTime,
          distanceKm: rKm,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Route added to master and transaction dropdown.");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to add route";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDriver = async () => {
    if (!dName.trim()) {
      showToast("Driver name is required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: dName,
          driverCode: dId,
          fatherName: dFather,
          dlNumber: dDl,
          dlExpiry: dExpiry,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Driver profile added to master.");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to add driver";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConductor = async () => {
    if (!cName.trim()) {
      showToast("Conductor name is required.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/conductors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: cName,
          conductorCode: cId,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Conductor added to transaction dropdown.");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to add conductor";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 1. Add Daily KM / Trip Entry Modal */}
      <Modal isOpen={activeModal === "km"} onClose={onClose} title="Add daily KM / trip entry">
        <div className="formgrid">
          <div className="field">
            <label>Trip date</label>
            <input type="date" value={fDate} onChange={(e) => setFDate(e.target.value)} />
          </div>
          <div className="field">
            <label>Bus / vehicle</label>
            <select value={fBus} onChange={(e) => handleBusChange(e.target.value)}>
              {buses.map((b) => (
                <option key={b.id} value={b.busNumber}>
                  {b.busNumber} ({b.model})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Driver</label>
            <select value={fDriver} onChange={(e) => setFDriver(e.target.value)}>
              {drivers.map((d) => (
                <option key={d.id} value={d.fullName}>
                  {d.driverCode} · {d.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Conductor</label>
            <select value={fConductor} onChange={(e) => setFConductor(e.target.value)}>
              {conductors.map((c) => (
                <option key={c.id} value={c.fullName}>
                  {c.conductorCode} · {c.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Route name (select manually)</label>
            <select value={fRouteName} onChange={(e) => handleRouteChange(e.target.value)}>
              {routes.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.routeCode} · {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Route time</label>
            <input placeholder="e.g. 06:30 AM" value={fRouteTime} onChange={(e) => setFRouteTime(e.target.value)} />
          </div>
          <div className="field">
            <label>Route KM (manual)</label>
            <input
              type="number"
              placeholder="Enter / confirm route KM"
              value={fRouteKm || ""}
              onChange={(e) => setFRouteKm(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>Opening odometer (KM)</label>
            <input
              type="number"
              placeholder="e.g. 184260"
              value={fStartOdo}
              onChange={(e) => setFStartOdo(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>Closing odometer (KM)</label>
            <input
              type="number"
              placeholder="e.g. 184410"
              value={fEndOdo}
              onChange={(e) => setFEndOdo(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label>Diesel consumption (L)</label>
            <input type="number" value={fDiesel} onChange={(e) => setFDiesel(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Route income (₹)</label>
            <input type="number" value={fIncome} onChange={(e) => setFIncome(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Oil category</label>
            <select value={fOilCategory} onChange={(e) => setFOilCategory(e.target.value)}>
              <option value="NO">NO</option>
              <option value="Engine oil">Engine oil</option>
              <option value="Gear oil">Gear oil</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="field">
            <label>Oil type</label>
            <select value={fOilType} onChange={(e) => setFOilType(e.target.value)}>
              <option value="NO">NO</option>
              <option value="15W-40">15W-40</option>
              <option value="20W-40">20W-40</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="field">
            <label>Available oil (L)</label>
            <input type="number" value={fOilAvailable} readOnly disabled />
          </div>
          <div className="field">
            <label>Oil quantity (L)</label>
            <input type="number" value={fOilQty} onChange={(e) => setFOilQty(Number(e.target.value))} />
          </div>
          <div className="field full">
            <label>Trip notes</label>
            <input placeholder="Optional trip remarks" value={fNotes} onChange={(e) => setFNotes(e.target.value)} />
          </div>
        </div>

        <div className="sectionnote" style={{ marginTop: "16px", marginBottom: "0" }}>
          <b>Validation & Ledger Rules:</b> Saving validates that closing KM is greater than or equal to opening KM. Entry automatically recalculates actual KM, DPKM, and IPKM, safely updates the bus&apos;s latest odometer reading, and deducts oil consumption from the inventory ledger.
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveTrip} disabled={loading}>
            {loading ? "Saving..." : "Save entry →"}
          </button>
        </div>
      </Modal>

      {/* 2. Register Vehicle Modal */}
      <Modal isOpen={activeModal === "bus"} onClose={onClose} title="Register a vehicle">
        <div className="formgrid">
          <div className="field">
            <label>Registration / bus number</label>
            <input placeholder="RJ-22-PA-0000" value={busNo} onChange={(e) => setBusNo(e.target.value)} />
          </div>
          <div className="field">
            <label>Vehicle model</label>
            <input placeholder="Ashok Leyland Viking / Tata Starbus" value={busModel} onChange={(e) => setBusModel(e.target.value)} />
          </div>
          <div className="field">
            <label>Current odometer (KM)</label>
            <input type="number" value={busOdo} onChange={(e) => setBusOdo(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Initial status</label>
            <select value={busStatus} onChange={(e) => setBusStatus(e.target.value)}>
              <option value="AVAILABLE">Available</option>
              <option value="ON_ROUTE">On Route</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>
          </div>
          <div className="field full">
            <label>Route assignment</label>
            <input value="No permanent route assignment — select route independently on each trip transaction" disabled />
          </div>
          <div className="field full">
            <label>Assigned driver</label>
            <input placeholder="e.g. Mahendra Singh" value={busDriver} onChange={(e) => setBusDriver(e.target.value)} />
          </div>
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveBus} disabled={loading}>
            {loading ? "Registering..." : "Save entry →"}
          </button>
        </div>
      </Modal>

      {/* 3. Edit Vehicle Modal */}
      <Modal isOpen={activeModal === "editBus"} onClose={onClose} title="Edit vehicle profile">
        {targetItem ? (
          <EditBusModalForm
            key={(targetItem as BusRecord).id}
            targetBus={targetItem as BusRecord}
            onClose={onClose}
            onSuccess={onSuccess}
            showToast={showToast}
          />
        ) : null}
      </Modal>

      {/* 4. Schedule Maintenance Modal */}
      <Modal isOpen={activeModal === "maintenance"} onClose={onClose} title="Schedule maintenance">
        <div className="formgrid">
          <div className="field">
            <label>Bus / vehicle</label>
            <select value={fBus} onChange={(e) => setFBus(e.target.value)}>
              {buses.map((b) => (
                <option key={b.id} value={b.busNumber}>
                  {b.busNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Maintenance task</label>
            <input placeholder="Engine oil + filter replacement" value={mTask} onChange={(e) => setMTask(e.target.value)} />
          </div>
          <div className="field">
            <label>Due date</label>
            <input type="date" value={mDue} onChange={(e) => setMDue(e.target.value)} />
          </div>
          <div className="field">
            <label>Due odometer (KM)</label>
            <input
              type="number"
              placeholder="e.g. 227000"
              value={mOdo}
              onChange={(e) => setMOdo(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <div className="field full">
            <label>Parts / material required</label>
            <input placeholder="Oil filter × 2, Engine oil × 20L" value={mParts} onChange={(e) => setMParts(e.target.value)} />
          </div>
          <div className="field">
            <label>Repeat interval (KM)</label>
            <input type="number" value={mInterval} onChange={(e) => setMInterval(Number(e.target.value))} />
          </div>
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveMaintenance} disabled={loading}>
            {loading ? "Scheduling..." : "Save entry →"}
          </button>
        </div>
      </Modal>

      {/* 5. Receive Stock / Record Purchase Modal */}
      <Modal isOpen={activeModal === "stock"} onClose={onClose} title="Receive stock / record purchase">
        <div className="formgrid">
          <div className="field">
            <label>Part name</label>
            <input placeholder="Engine Oil 15W-40" value={sName} onChange={(e) => setSName(e.target.value)} />
          </div>
          <div className="field">
            <label>SKU / part ID</label>
            <input placeholder="PRT-042" value={sSku} onChange={(e) => setSSku(e.target.value)} />
          </div>
          <div className="field">
            <label>Category</label>
            <select value={sCat} onChange={(e) => setSCat(e.target.value)}>
              <option value="LUBRICANTS">Lubricants</option>
              <option value="FILTERS">Filters</option>
              <option value="BRAKES">Brakes</option>
              <option value="ELECTRICAL">Electrical</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div className="field">
            <label>Quantity received</label>
            <input type="number" value={sQty} onChange={(e) => setSQty(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Unit</label>
            <select value={sUnit} onChange={(e) => setSUnit(e.target.value)}>
              <option value="L">L</option>
              <option value="pcs">pcs</option>
              <option value="sets">sets</option>
              <option value="kg">kg</option>
            </select>
          </div>
          <div className="field">
            <label>Minimum / reorder level</label>
            <input type="number" value={sMin} onChange={(e) => setSMin(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Supplier</label>
            <input placeholder="Marwar Auto Parts / Rajasthan Spares" value={sSupplier} onChange={(e) => setSSupplier(e.target.value)} />
          </div>
          <div className="field">
            <label>Invoice number</label>
            <input placeholder="INV-0001" value={sInvoice} onChange={(e) => setSInvoice(e.target.value)} />
          </div>
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveStock} disabled={loading}>
            {loading ? "Saving..." : "Save entry →"}
          </button>
        </div>
      </Modal>

      {/* 6. Issue Part Modal */}
      <Modal isOpen={activeModal === "issuePart"} onClose={onClose} title="Issue spare part or lubricant">
        <div className="formgrid">
          <div className="field">
            <label>Select part from inventory</label>
            <select value={issueItemId} onChange={(e) => setIssueItemId(e.target.value)}>
              {inventoryItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.sku} · {item.name} (Stock: {item.currentStock} {item.unit})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Quantity to issue</label>
            <input type="number" min={1} value={issueQty} onChange={(e) => setIssueQty(Number(e.target.value))} />
          </div>
          <div className="field">
            <label>Work order / Vehicle reference</label>
            <input placeholder="e.g. WO-2026-001 or RJ-22-PA-1842" value={issueRef} onChange={(e) => setIssueRef(e.target.value)} />
          </div>
          <div className="field">
            <label>Usage reason / Notes</label>
            <input placeholder="e.g. Routine service replacement" value={issueNotes} onChange={(e) => setIssueNotes(e.target.value)} />
          </div>
        </div>
        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleIssuePart} disabled={loading}>
            {loading ? "Issuing..." : "Issue part"}
          </button>
        </div>
      </Modal>

      {/* 7. Add Compliance Document Modal */}
      <Modal isOpen={activeModal === "complianceDoc"} onClose={onClose} title="Add compliance certificate">
        <div className="formgrid">
          <div className="field">
            <label>Bus registration or Driver</label>
            <input placeholder="RJ-22-PA-0000 or Driver name" value={compEntity} onChange={(e) => setCompEntity(e.target.value)} />
          </div>
          <div className="field">
            <label>Document type</label>
            <select value={compType} onChange={(e) => setCompType(e.target.value)}>
              <option value="INSURANCE">Insurance Policy</option>
              <option value="FITNESS">Fitness Certificate</option>
              <option value="PERMIT">State Route Permit</option>
              <option value="PUC">Pollution Under Control (PUC)</option>
              <option value="ROAD_TAX">Road Tax Due</option>
              <option value="DRIVING_LICENCE">Driving Licence</option>
            </select>
          </div>
          <div className="field">
            <label>Certificate / Policy number</label>
            <input placeholder="e.g. UI-88492019-22" value={compDocNo} onChange={(e) => setCompDocNo(e.target.value)} />
          </div>
          <div className="field">
            <label>Expiry date</label>
            <input type="date" value={compExpiry} onChange={(e) => setCompExpiry(e.target.value)} />
          </div>
          <div className="field full">
            <label>Notes / Renewal instructions</label>
            <input placeholder="RTO office, insurance provider, or remarks" value={compNotes} onChange={(e) => setCompNotes(e.target.value)} />
          </div>
        </div>
        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveCompliance} disabled={loading}>
            {loading ? "Saving..." : "Save document"}
          </button>
        </div>
      </Modal>

      {/* 8. Record Safety Incident Modal */}
      <Modal isOpen={activeModal === "incident"} onClose={onClose} title="Record safety incident / claim">
        <div className="formgrid">
          <div className="field">
            <label>Vehicle number</label>
            <select value={incBus} onChange={(e) => setIncBus(e.target.value)}>
              {buses.map((b) => (
                <option key={b.id} value={b.busNumber}>
                  {b.busNumber}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Driver involved</label>
            <select value={incDriver} onChange={(e) => setIncDriver(e.target.value)}>
              {drivers.map((d) => (
                <option key={d.id} value={d.fullName}>
                  {d.fullName}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Incident date</label>
            <input type="date" value={incDate} onChange={(e) => setIncDate(e.target.value)} />
          </div>
          <div className="field">
            <label>Estimated repair cost (₹)</label>
            <input type="number" value={incCost} onChange={(e) => setIncCost(Number(e.target.value))} />
          </div>
          <div className="field full">
            <label>Incident description</label>
            <input placeholder="Describe occurrence, road location, damage details" value={incDesc} onChange={(e) => setIncDesc(e.target.value)} />
          </div>
        </div>
        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveIncident} disabled={loading}>
            {loading ? "Recording..." : "Record incident"}
          </button>
        </div>
      </Modal>

      {/* 9. Add Route Modal */}
      <Modal isOpen={activeModal === "route"} onClose={onClose} title="Add route">
        <div className="formgrid">
          <div className="field">
            <label>Route ID</label>
            <input placeholder="R-09" value={rId} onChange={(e) => setRId(e.target.value)} />
          </div>
          <div className="field">
            <label>Route name</label>
            <input placeholder="FALNA - MOKALSAR" value={rName} onChange={(e) => setRName(e.target.value)} />
          </div>
          <div className="field">
            <label>Route time</label>
            <input placeholder="07:30 AM" value={rTime} onChange={(e) => setRTime(e.target.value)} />
          </div>
          <div className="field">
            <label>Route distance (KM)</label>
            <input type="number" value={rKm || ""} onChange={(e) => setRKm(Number(e.target.value))} />
          </div>
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveRoute} disabled={loading}>
            {loading ? "Saving..." : "Save entry →"}
          </button>
        </div>
      </Modal>

      {/* 10. Add Driver Modal */}
      <Modal isOpen={activeModal === "driver"} onClose={onClose} title="Add driver">
        <div className="formgrid">
          <div className="field">
            <label>Driver name</label>
            <input placeholder="Full name" value={dName} onChange={(e) => setDName(e.target.value)} />
          </div>
          <div className="field">
            <label>Driver ID</label>
            <input placeholder="DRV-024" value={dId} onChange={(e) => setDId(e.target.value)} />
          </div>
          <div className="field">
            <label>Father&apos;s name</label>
            <input placeholder="Father's full name" value={dFather} onChange={(e) => setDFather(e.target.value)} />
          </div>
          <div className="field">
            <label>Driving licence number</label>
            <input placeholder="DL number e.g. RJ1420160012345" value={dDl} onChange={(e) => setDDl(e.target.value)} />
          </div>
          <div className="field">
            <label>Licence expiry</label>
            <input type="date" value={dExpiry} onChange={(e) => setDExpiry(e.target.value)} />
          </div>
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveDriver} disabled={loading}>
            {loading ? "Saving..." : "Save entry →"}
          </button>
        </div>
      </Modal>

      {/* 11. Add Conductor Modal */}
      <Modal isOpen={activeModal === "conductor"} onClose={onClose} title="Add conductor">
        <div className="formgrid">
          <div className="field">
            <label>Conductor name</label>
            <input placeholder="Full name" value={cName} onChange={(e) => setCName(e.target.value)} />
          </div>
          <div className="field">
            <label>Conductor ID</label>
            <input placeholder="CON-024" value={cId} onChange={(e) => setCId(e.target.value)} />
          </div>
        </div>

        <div className="formactions">
          <button className="btn secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button className="btn primary" onClick={handleSaveConductor} disabled={loading}>
            {loading ? "Saving..." : "Save entry →"}
          </button>
        </div>
      </Modal>
    </>
  );
}

function EditBusModalForm({
  targetBus,
  onClose,
  onSuccess,
  showToast,
}: {
  targetBus: BusRecord;
  onClose: () => void;
  onSuccess: () => void;
  showToast: (msg: string) => void;
}) {
  const [model, setModel] = useState(targetBus.model || "");
  const [driver, setDriver] = useState(targetBus.assignedDriver || "");
  const [status, setStatus] = useState<BusRecord["status"]>(targetBus.status || "AVAILABLE");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/buses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: targetBus.id,
          model,
          assignedDriver: driver,
          status,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      showToast("Vehicle profile updated successfully.");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update vehicle";
      showToast(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="formgrid">
        <div className="field">
          <label>Vehicle Model</label>
          <input value={model} onChange={(e) => setModel(e.target.value)} />
        </div>
        <div className="field">
          <label>Assigned Driver</label>
          <input value={driver} onChange={(e) => setDriver(e.target.value)} />
        </div>
        <div className="field full">
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as BusRecord["status"])}>
            <option value="AVAILABLE">Available</option>
            <option value="ON_ROUTE">On Route</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>
      <div className="formactions">
        <button className="btn secondary" onClick={onClose} disabled={loading}>
          Cancel
        </button>
        <button className="btn primary" onClick={handleUpdate} disabled={loading}>
          {loading ? "Updating..." : "Update vehicle"}
        </button>
      </div>
    </>
  );
}

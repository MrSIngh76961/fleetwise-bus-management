import * as XLSX from "xlsx";

/**
 * Formats a number with Indian thousand separators (e.g. 1,84,260)
 */
export function fmt(val: number | string | null | undefined): string {
  if (val === null || val === undefined || val === "") return "0";
  const num = Number(val);
  if (isNaN(num)) return "0";
  return num.toLocaleString("en-IN");
}

/**
 * Formats currency in Indian Rupees
 */
export function fmtCurrency(val: number | string | null | undefined): string {
  return `₹${fmt(val)}`;
}

/**
 * Formats date into readable string: e.g. "13 Oct 2026"
 */
export function fmtDate(d: string | Date | null | undefined): string {
  if (!d) return "—";
  try {
    const date = typeof d === "string" ? new Date(d) : d;
    if (isNaN(date.getTime())) return String(d);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return String(d);
  }
}

/**
 * Calculate DPKM / mileage (km / Litre of diesel)
 */
export function calculateDpkm(actualKm: number, dieselLitres: number): number {
  if (!dieselLitres || dieselLitres <= 0) return 0;
  return Number((actualKm / dieselLitres).toFixed(2));
}

/**
 * Calculate IPKM (Income per Kilometre)
 */
export function calculateIpkm(routeIncome: number, actualKm: number): number {
  if (!actualKm || actualKm <= 0) return 0;
  return Number((routeIncome / actualKm).toFixed(2));
}

/**
 * Export data array to CSV file download
 */
export function exportToCSV(data: Record<string, unknown>[], filename: string) {
  if (!data || data.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export data array to Excel (.xlsx) file download
 */
export function exportToExcel(data: Record<string, unknown>[], filename: string, sheetName = "Sheet1") {
  if (!data || data.length === 0) return;
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

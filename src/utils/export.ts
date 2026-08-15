"use client";

import * as XLSX from "xlsx";

export interface ExportColumn {
  key: string;
  label: string;
}

function normalizeRows(rows: Record<string, unknown>[], columns: ExportColumn[]) {
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const col of columns) {
      const value = row[col.key];
      out[col.label] = value instanceof Date ? value.toISOString().slice(0, 10) : value ?? "";
    }
    return out;
  });
}

export function exportToExcel(
  rows: Record<string, unknown>[],
  columns: ExportColumn[],
  filename: string
) {
  const data = normalizeRows(rows, columns);
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

export function exportToCSV(
  rows: Record<string, unknown>[],
  columns: ExportColumn[],
  filename: string
) {
  const data = normalizeRows(rows, columns);
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

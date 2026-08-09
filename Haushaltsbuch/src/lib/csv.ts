export interface CsvColumn<T> {
  header: string;
  value: (row: T) => string | number;
}

function escapeField(value: string): string {
  if (/[";\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatValue(value: string | number): string {
  if (typeof value === "number") {
    // German decimal convention: comma instead of dot.
    return value.toFixed(2).replace(".", ",");
  }
  return escapeField(value);
}

export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]): string {
  const header = columns.map((c) => escapeField(c.header)).join(";");
  const lines = rows.map((row) =>
    columns.map((c) => formatValue(c.value(row))).join(";"),
  );
  return [header, ...lines].join("\r\n");
}

export function downloadCsv(filename: string, csvContent: string): void {
  const BOM = "﻿";
  const blob = new Blob([BOM + csvContent], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

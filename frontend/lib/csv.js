// Convert the pipeline's structured_data into CSV / TSV for export.

function cell(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}

function esc(v, sep) {
  const s = cell(v);
  if (s.includes('"') || s.includes("\n") || s.includes(sep)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function rowsFromData(data) {
  if (!data || typeof data !== "object") return { headers: [], rows: [] };

  // Hub pages: a list of typed entities → one row per entity.
  if (Array.isArray(data.entities) && data.entities.length) {
    const headers = [];
    for (const e of data.entities) {
      for (const k of Object.keys(e || {})) {
        if (!headers.includes(k)) headers.push(k);
      }
    }
    const rows = data.entities.map((e) => headers.map((h) => e?.[h]));
    return { headers, rows };
  }

  // Single object → key/value rows (skip JSON-LD context).
  const headers = ["field", "value"];
  const rows = Object.entries(data)
    .filter(([k]) => k !== "@context" && k !== "entities")
    .map(([k, v]) => [k, v]);
  return { headers, rows };
}

function serialize(data, sep) {
  const { headers, rows } = rowsFromData(data);
  const lines = [headers.map((h) => esc(h, sep)).join(sep)];
  for (const r of rows) lines.push(r.map((c) => esc(c, sep)).join(sep));
  return lines.join("\n");
}

export function toCSV(data) {
  return serialize(data, ",");
}

export function toTSV(data) {
  return serialize(data, "\t");
}

export function downloadCSV(data, filename = "scrapeflow-export.csv") {
  const blob = new Blob([toCSV(data)], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

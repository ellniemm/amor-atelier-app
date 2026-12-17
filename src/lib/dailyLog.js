import {
  readSheet,
  appendRow,
  updateRow,
  ensureSheetExists,
  ensureHeaders,
} from "./googleSheets";
import { isoToIndonesian, parseIndonesianDate } from "./format";
import { DAILY_LOG_HEADERS } from "./dailyLogItems";

export const SHEET_DAILY_LOG = process.env.SHEET_TAB_DAILY_LOG || "Daily Log";

function sameDate(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// Menyimpan satu atau beberapa item untuk tanggal tertentu (format "yyyy-mm-dd").
// Kalau baris tanggal itu sudah ada → update sel yang dikirim saja (sel lain
// dipertahankan). Kalau belum ada → buat baris baru.
export async function saveDailyLogEntry(tanggalIso, fields) {
  const allowed = DAILY_LOG_HEADERS.filter((h) => h !== "Tanggal");
  const clean = {};
  for (const [key, val] of Object.entries(fields)) {
    if (!allowed.includes(key)) {
      throw new Error(`Item tidak dikenal: ${key}`);
    }
    clean[key] = typeof val === "string" ? val.trim() : String(val ?? "").trim();
  }
  if (Object.keys(clean).length === 0) {
    throw new Error("Tidak ada data yang dikirim.");
  }

  const target = parseIndonesianDate(isoToIndonesian(tanggalIso));
  if (!target) {
    throw new Error("Format tanggal tidak valid.");
  }

  await ensureSheetExists(SHEET_DAILY_LOG);
  const headers = await ensureHeaders(SHEET_DAILY_LOG, DAILY_LOG_HEADERS);

  const tanggalHeader = headers.includes("Tanggal") ? "Tanggal" : headers[0];
  const { rows } = await readSheet(SHEET_DAILY_LOG);
  const existing = rows.find((r) =>
    sameDate(parseIndonesianDate(r[tanggalHeader]), target)
  );

  if (existing) {
    const data = {};
    headers.forEach((h) => {
      data[h] = existing[h] ?? "";
    });
    Object.assign(data, clean);
    await updateRow(SHEET_DAILY_LOG, existing._row, headers, data);
    return { created: false };
  }

  const dataObj = { [tanggalHeader]: isoToIndonesian(tanggalIso), ...clean };
  await appendRow(SHEET_DAILY_LOG, headers, dataObj);
  return { created: true };
}

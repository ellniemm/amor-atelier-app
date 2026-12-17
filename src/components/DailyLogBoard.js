"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Trash2,
  Loader2,
} from "lucide-react";
import {
  todayIso,
  indonesianToIso,
  parseIndonesianDate,
} from "@/lib/format";
import { DAILY_LOG_ITEMS } from "@/lib/dailyLogItems";
import DateField from "./DateField";

const TOTAL = DAILY_LOG_ITEMS.length;

// Nilai kolom Tanggal di sheet → "yyyy-mm-dd". Menerima "dd/mm/yyyy",
// "yyyy-mm-dd", atau nomor seri tanggal Google Sheets.
function rowDateIso(raw) {
  if (raw === null || raw === undefined || raw === "") return "";

  if (typeof raw === "number" && raw > 20000 && raw < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + raw * 86400000);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
      d.getUTCDate()
    ).padStart(2, "0")}`;
  }

  const iso = indonesianToIso(raw);
  if (iso) return iso;

  const d = parseIndonesianDate(raw);
  if (!d) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function rowValues(row) {
  const v = {};
  DAILY_LOG_ITEMS.forEach((it) => {
    v[it.header] = String(row?.[it.header] ?? "").trim();
  });
  return v;
}

export default function DailyLogBoard({ rows }) {
  const [date, setDate] = useState(todayIso());

  // Peta "yyyy-mm-dd" → baris sheet.
  const byDate = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      const iso = rowDateIso(r["Tanggal"]);
      if (iso) map[iso] = r;
    });
    return map;
  }, [rows]);

  const currentRow = byDate[date];
  const values = useMemo(() => rowValues(currentRow), [currentRow]);
  const doneCount = DAILY_LOG_ITEMS.filter((it) => values[it.header]).length;

  const history = useMemo(
    () =>
      Object.entries(byDate).sort((a, b) => (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)),
    [byDate]
  );

  return (
    <div className="space-y-6">
      {/* ---- Kartu tanggal & progres ---- */}
      <div className="rounded-2xl border border-line p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium">Daily Log</p>
          <p className="text-xs text-ink/50 tabular-nums">
            {doneCount}/{TOTAL} selesai
          </p>
        </div>
        <DateField label="Tanggal" value={date} onChange={setDate} />
        <div className="mt-3 h-1.5 w-full rounded-full bg-ink/10 overflow-hidden">
          <div
            className="h-full bg-income transition-all"
            style={{ width: `${(doneCount / TOTAL) * 100}%` }}
          />
        </div>
      </div>

      {/* ---- Daftar item ---- */}
      <ul className="divide-y divide-line rounded-2xl border border-line px-4">
        {DAILY_LOG_ITEMS.map((item) => (
          <LogItem
            key={`${date}-${item.header}`}
            item={item}
            dateIso={date}
            savedValue={values[item.header]}
          />
        ))}
      </ul>

      {/* ---- Riwayat per tanggal ---- */}
      <div>
        <h2 className="font-display text-lg mb-3">Riwayat</h2>
        <ul className="divide-y divide-line">
          {history.length === 0 && (
            <li className="py-4 text-sm text-ink/50">Belum ada riwayat.</li>
          )}
          {history.map(([iso, row]) => {
            const filled = DAILY_LOG_ITEMS.filter(
              (it) => String(row[it.header] ?? "").trim()
            ).length;
            const active = iso === date;
            return (
              <li key={iso}>
                <button
                  type="button"
                  onClick={() => setDate(iso)}
                  className="w-full py-3 flex items-center justify-between gap-2 text-left"
                >
                  <div>
                    <p className={`text-sm ${active ? "text-wine font-medium" : ""}`}>
                      {row["Tanggal"] || iso}
                    </p>
                    <p className="text-xs text-ink/40 tabular-nums">
                      {filled}/{TOTAL} selesai
                    </p>
                  </div>
                  <span className="text-xs text-ink/40">Lihat ›</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function LogItem({ item, dateIso, savedValue }) {
  const router = useRouter();
  const [value, setValue] = useState(savedValue);
  const [draft, setDraft] = useState(savedValue);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const busy = saving || uploading;

  async function persist(nextValue) {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/daily-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal: dateIso,
          fields: { [item.header]: nextValue },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan.");
      setValue(nextValue);
      setDraft(nextValue);
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("files", file);
      form.append("prefix", `Testimoni ${dateIso}`);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengunggah foto.");
      const link = data.link || data.links?.[0];
      if (!link) throw new Error("Link foto tidak ditemukan.");
      await persist(link);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  const done = Boolean(value);

  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        {done ? (
          <CheckCircle2 size={18} className="text-income shrink-0 mt-0.5" />
        ) : (
          <Circle size={18} className="text-ink/20 shrink-0 mt-0.5" />
        )}

        <div className="flex-1 min-w-0">
          <p className="text-sm">{item.label}</p>

          {item.kind === "link" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const next = draft.trim();
                if (!next || busy) return;
                persist(next);
              }}
              className="mt-2 flex gap-2"
            >
              <input
                type="url"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tempel link..."
                className="flex-1 min-w-0 rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:border-wine"
              />
              <button
                type="submit"
                disabled={busy || !draft.trim() || draft.trim() === value}
                className="rounded-lg bg-wine text-paper px-3 py-2 text-xs font-medium disabled:opacity-40"
              >
                {saving ? "..." : "Simpan"}
              </button>
            </form>
          ) : (
            <div className="mt-2">
              <label
                className={`inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-medium cursor-pointer ${
                  busy ? "opacity-50 pointer-events-none" : ""
                }`}
              >
                {uploading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : null}
                {uploading
                  ? "Mengunggah..."
                  : done
                    ? "Ganti foto"
                    : "Pilih foto"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhoto}
                  disabled={busy}
                />
              </label>
            </div>
          )}

          {done && (
            <div className="mt-1.5 flex items-center gap-3 text-xs">
              <a
                href={value}
                target="_blank"
                rel="noreferrer"
                className="text-wine underline underline-offset-2 inline-flex items-center gap-1"
              >
                {item.kind === "foto" ? "Lihat foto" : "Buka link"}
                <ExternalLink size={12} />
              </a>
              <button
                type="button"
                onClick={() => persist("")}
                disabled={busy}
                className="text-ink/40 hover:text-outcome inline-flex items-center gap-1 disabled:opacity-40"
              >
                <Trash2 size={12} /> Hapus
              </button>
            </div>
          )}

          {error && <p className="text-xs text-outcome mt-1">{error}</p>}
        </div>
      </div>
    </li>
  );
}

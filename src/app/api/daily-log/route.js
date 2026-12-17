import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { readSheet } from "@/lib/googleSheets";
import { SHEET_DAILY_LOG, saveDailyLogEntry } from "@/lib/dailyLog";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { headers, rows } = await readSheet(SHEET_DAILY_LOG);
    return NextResponse.json({ headers, rows });
  } catch (err) {
    // Tab belum ada — bukan error fatal, cukup kosong.
    return NextResponse.json({ headers: [], rows: [] });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const tanggal = body.tanggal;
    const fields = body.fields;

    if (!tanggal || !/^\d{4}-\d{2}-\d{2}$/.test(String(tanggal))) {
      return NextResponse.json({ error: "Format tanggal tidak valid." }, { status: 400 });
    }
    if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
      return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
    }

    const result = await saveDailyLogEntry(tanggal, fields);
    return NextResponse.json({ success: true, result });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

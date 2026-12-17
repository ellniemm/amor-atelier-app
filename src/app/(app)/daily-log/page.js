import { readSheet } from "@/lib/googleSheets";
import { SHEET_DAILY_LOG } from "@/lib/dailyLog";
import DailyLogBoard from "@/components/DailyLogBoard";

export const dynamic = "force-dynamic";

export default async function DailyLogPage() {
  let rows = [];

  // Tab "Daily Log" mungkin belum pernah dibuat — tampilkan keadaan kosong.
  try {
    const data = await readSheet(SHEET_DAILY_LOG);
    rows = data.rows;
  } catch (err) {
    rows = [];
  }

  return (
    <div className="mt-2 space-y-6">
      <DailyLogBoard rows={rows} />
    </div>
  );
}

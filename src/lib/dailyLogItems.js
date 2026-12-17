// Daftar item Daily Log — dipakai bersama oleh server (API route, halaman)
// dan client (DailyLogBoard). Jangan import googleapis di file ini.
//
// Satu baris sheet = satu tanggal. Tiap item punya kolom sendiri; sel terisi
// (link / foto) berarti task itu sudah dikerjakan.

export const DAILY_LOG_HEADERS = [
  "Tanggal",
  "Konten TikTok & IG",
  "Portofolio IG 1",
  "Portofolio IG 2",
  "Portofolio IG 3",
  "Testimoni",
  "Edit SCRL TikTok",
  "Utas",
  "Konten TikTok",
  "Keranjang Shopee",
];

// kind: "link" → isi link, "foto" → upload foto (masuk Google Drive).
export const DAILY_LOG_ITEMS = [
  { header: "Konten TikTok & IG", label: "Upload konten TikTok & IG", kind: "link" },
  { header: "Portofolio IG 1", label: "Upload portofolio di IG (1)", kind: "link" },
  { header: "Portofolio IG 2", label: "Upload portofolio di IG (2)", kind: "link" },
  { header: "Portofolio IG 3", label: "Upload portofolio di IG (3)", kind: "link" },
  { header: "Testimoni", label: "Upload testimoni", kind: "foto" },
  { header: "Edit SCRL TikTok", label: "Edit SCRL untuk TikTok", kind: "link" },
  { header: "Utas", label: "Upload utas", kind: "link" },
  { header: "Konten TikTok", label: "Upload konten TikTok", kind: "link" },
  { header: "Keranjang Shopee", label: "Upload keranjang Shopee", kind: "link" },
];

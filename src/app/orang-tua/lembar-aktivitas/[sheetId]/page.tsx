import { notFound } from "next/navigation";
import { ACTIVITY_SHEETS } from "@/data/activity-sheets";
import PrintableActivitySheetClient from "@/components/orang-tua/PrintableActivitySheetClient";

export function generateStaticParams() {
  return ACTIVITY_SHEETS.map((sheet) => ({ sheetId: sheet.id }));
}

export default async function OrangTuaPrintableSheetPage({
  params,
}: {
  params: Promise<{ sheetId: string }>;
}) {
  const { sheetId } = await params;
  const sheet = ACTIVITY_SHEETS.find((s) => s.id === sheetId);
  if (!sheet) {
    notFound();
  }

  return <PrintableActivitySheetClient sheet={sheet} />;
}

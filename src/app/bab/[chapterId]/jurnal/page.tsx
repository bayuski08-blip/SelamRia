import { notFound } from "next/navigation";
import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import JurnalPageClient from "@/components/jurnal/JurnalPageClient";

export function generateStaticParams() {
  return getAllMockChapters().map((ch) => ({ chapterId: ch.id }));
}

export default async function ChapterJurnalPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const resolved = getMockChapterById(chapterId);
  if (!resolved) {
    notFound();
  }

  return (
    <JurnalPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

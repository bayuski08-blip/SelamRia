import { notFound } from "next/navigation";
import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import ChapterPageClient from "@/components/dive-map/ChapterPageClient";

export function generateStaticParams() {
  return getAllMockChapters().map((ch) => ({ chapterId: ch.id }));
}

export default async function ChapterPage({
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
    <ChapterPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

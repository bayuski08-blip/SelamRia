import { notFound } from "next/navigation";
import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import UtakAtikPageClient from "@/components/utak-atik/UtakAtikPageClient";

export function generateStaticParams() {
  return getAllMockChapters().map((ch) => ({ chapterId: ch.id }));
}

export default async function ChapterUtakAtikPage({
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
    <UtakAtikPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

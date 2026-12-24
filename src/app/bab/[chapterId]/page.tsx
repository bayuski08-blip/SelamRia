import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import ChapterPageClient from "@/components/dive-map/ChapterPageClient";
import DynamicChapterFallback from "@/components/dive-map/DynamicChapterFallback";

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
    return <DynamicChapterFallback chapterId={chapterId} target="chapter" />;
  }

  return (
    <ChapterPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

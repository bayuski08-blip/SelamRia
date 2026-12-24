import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import UtakAtikPageClient from "@/components/utak-atik/UtakAtikPageClient";
import DynamicChapterFallback from "@/components/dive-map/DynamicChapterFallback";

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
    return <DynamicChapterFallback chapterId={chapterId} target="utak-atik" />;
  }

  return (
    <UtakAtikPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import IntipPageClient from "@/components/intip/IntipPageClient";
import DynamicChapterFallback from "@/components/dive-map/DynamicChapterFallback";

export function generateStaticParams() {
  return getAllMockChapters().map((ch) => ({ chapterId: ch.id }));
}

export default async function ChapterIntipPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const resolved = getMockChapterById(chapterId);
  if (!resolved) {
    return <DynamicChapterFallback chapterId={chapterId} target="intip" />;
  }

  return (
    <IntipPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

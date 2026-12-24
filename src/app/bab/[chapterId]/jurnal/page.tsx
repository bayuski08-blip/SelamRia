import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import JurnalPageClient from "@/components/jurnal/JurnalPageClient";
import DynamicChapterFallback from "@/components/dive-map/DynamicChapterFallback";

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
    return <DynamicChapterFallback chapterId={chapterId} target="jurnal" />;
  }

  return (
    <JurnalPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

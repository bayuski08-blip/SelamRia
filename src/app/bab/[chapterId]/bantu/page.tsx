import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import BantuPageClient from "@/components/bantu/BantuPageClient";
import DynamicChapterFallback from "@/components/dive-map/DynamicChapterFallback";

export function generateStaticParams() {
  return getAllMockChapters().map((ch) => ({ chapterId: ch.id }));
}

export default async function ChapterBantuPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const resolved = getMockChapterById(chapterId);
  if (!resolved) {
    return <DynamicChapterFallback chapterId={chapterId} target="bantu" />;
  }

  return (
    <BantuPageClient
      diveClass={resolved.diveClass}
      chapter={resolved.chapter}
    />
  );
}

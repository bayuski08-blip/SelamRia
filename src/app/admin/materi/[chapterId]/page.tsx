import { getAllMockChapters, getMockChapterById } from "@/data/dive-map";
import AdminChapterEditorClient from "@/components/admin/AdminChapterEditorClient";
import DynamicChapterFallback from "@/components/dive-map/DynamicChapterFallback";

export function generateStaticParams() {
  return getAllMockChapters().map((ch) => ({ chapterId: ch.id }));
}

export default async function AdminChapterEditorPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const resolved = getMockChapterById(chapterId);
  if (!resolved) {
    return <DynamicChapterFallback chapterId={chapterId} target="admin-editor" />;
  }

  return <AdminChapterEditorClient initialChapter={resolved.chapter} />;
}

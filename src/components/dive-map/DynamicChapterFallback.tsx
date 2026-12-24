import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { DiveClassPlace, MockChapter } from "@/data/dive-map";
import { resolveDynamicChapterFromDb } from "@/lib/chapter-resolver";
import ChapterPageClient from "@/components/dive-map/ChapterPageClient";
import IntipPageClient from "@/components/intip/IntipPageClient";
import UtakAtikPageClient from "@/components/utak-atik/UtakAtikPageClient";
import BantuPageClient from "@/components/bantu/BantuPageClient";
import JurnalPageClient from "@/components/jurnal/JurnalPageClient";
import AdminChapterEditorClient from "@/components/admin/AdminChapterEditorClient";

export type ChapterRouteTarget =
  | "chapter"
  | "intip"
  | "utak-atik"
  | "bantu"
  | "jurnal"
  | "admin-editor";

function renderTarget(
  target: ChapterRouteTarget,
  resolved: { diveClass: DiveClassPlace; chapter: MockChapter }
) {
  switch (target) {
    case "chapter":
      return (
        <ChapterPageClient
          diveClass={resolved.diveClass}
          chapter={resolved.chapter}
        />
      );
    case "intip":
      return (
        <IntipPageClient
          diveClass={resolved.diveClass}
          chapter={resolved.chapter}
        />
      );
    case "utak-atik":
      return (
        <UtakAtikPageClient
          diveClass={resolved.diveClass}
          chapter={resolved.chapter}
        />
      );
    case "bantu":
      return (
        <BantuPageClient
          diveClass={resolved.diveClass}
          chapter={resolved.chapter}
        />
      );
    case "jurnal":
      return (
        <JurnalPageClient
          diveClass={resolved.diveClass}
          chapter={resolved.chapter}
        />
      );
    case "admin-editor":
      return <AdminChapterEditorClient initialChapter={resolved.chapter} />;
  }
}

async function DynamicChapterDbLoader({
  chapterId,
  target,
}: {
  chapterId: string;
  target: ChapterRouteTarget;
}) {
  const resolved = await resolveDynamicChapterFromDb(chapterId, {
    includeDrafts: target === "admin-editor",
  });
  if (!resolved) {
    notFound();
  }
  return renderTarget(target, resolved);
}

/**
 * Suspense-wrapped fallback that resolves chapters added via Admin DB at request time
 * while preserving static prerendering for the 27 default chapters.
 */
export default function DynamicChapterFallback({
  chapterId,
  target,
}: {
  chapterId: string;
  target: ChapterRouteTarget;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#EBF7FA] text-[#0E2F44] font-semibold">
          Memuat bab menyelam...
        </main>
      }
    >
      <DynamicChapterDbLoader chapterId={chapterId} target={target} />
    </Suspense>
  );
}

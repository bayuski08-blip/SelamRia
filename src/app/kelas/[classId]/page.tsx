import { notFound } from "next/navigation";
import { DIVE_CLASSES, type DiveClassId } from "@/data/dive-map";
import ClassPageClient from "@/components/dive-map/ClassPageClient";

export function generateStaticParams() {
  return DIVE_CLASSES.map((cls) => ({ classId: cls.id }));
}

export default async function ClassPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const valid = DIVE_CLASSES.some((c) => c.id === classId);
  if (!valid) {
    notFound();
  }

  return <ClassPageClient classId={classId as DiveClassId} />;
}

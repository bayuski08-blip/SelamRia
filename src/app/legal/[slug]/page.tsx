import { notFound } from "next/navigation";
import LegalDocumentClient from "@/components/legal/LegalDocumentClient";
import {
  getLegalDocumentBySlug,
  LEGAL_DOCUMENTS,
} from "@/data/legal-documents";

export function generateStaticParams() {
  return LEGAL_DOCUMENTS.map((doc) => ({ slug: doc.slug }));
}

export default async function LegalDocumentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getLegalDocumentBySlug(slug);
  if (!doc) {
    notFound();
  }
  return <LegalDocumentClient doc={doc} />;
}

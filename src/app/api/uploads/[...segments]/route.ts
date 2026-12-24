import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, connection } from "next/server";
import { resolveMediaUploadsRoot } from "@/db/bootstrap.mjs";

const MIME_BY_EXT: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ segments: string[] }> }
) {
  await connection();
  try {
    const { segments } = await context.params;
    if (!Array.isArray(segments) || segments.length === 0) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
    }

    const uploadsRoot = resolveMediaUploadsRoot();
    const resolvedTarget = path.resolve(uploadsRoot, ...segments);

    if (
      resolvedTarget !== uploadsRoot &&
      !resolvedTarget.startsWith(`${uploadsRoot}${path.sep}`)
    ) {
      return NextResponse.json({ error: "Akses berkas ditolak." }, { status: 403 });
    }

    const data = await fs.readFile(resolvedTarget).catch(() => null);
    if (!data) {
      return NextResponse.json({ error: "Berkas tidak ditemukan." }, { status: 404 });
    }

    const ext = path.extname(resolvedTarget).toLowerCase();
    const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";

    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("GET /api/uploads/[...segments] error:", err);
    return NextResponse.json(
      { error: "Gagal membaca berkas media." },
      { status: 500 }
    );
  }
}

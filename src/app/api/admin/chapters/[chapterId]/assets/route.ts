import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import { chapters, db, mediaAssets } from "@/db";
import {
  isPersistentUploadsOutsidePublic,
  resolveMediaUploadsRoot,
} from "@/db/bootstrap.mjs";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";
import { recomputeSingleChapterReadiness } from "@/lib/chapter-readiness";

const ALLOWED_PARTS = new Set([
  "intip",
  "utak-atik",
  "bantu",
  "jurnal",
  "umum",
]);

function sanitizeFileSegment(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 64);
}

export async function GET(
  req: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const { chapterId } = await context.params;
    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan." },
        { status: 404 }
      );
    }

    const rows = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.chapterId, chapterId))
      .orderBy(desc(mediaAssets.createdAt));

    return NextResponse.json({
      chapterId,
      statusTerbit: chapter.statusTerbit,
      versiNaskah: chapter.versiNaskah,
      assets: rows.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/chapters/[chapterId]/assets error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar aset media bab." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const { chapterId } = await context.params;
    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan." },
        { status: 404 }
      );
    }

    const contentType = req.headers.get("content-type") ?? "";
    let jenis = "audio";
    let bagian = "intip";
    let kunci = `${chapterId}-aset`;
    let status: "draf" | "final" = "final";
    let durasiMs: number | null = null;
    let url = "";
    let ukuranBytes = 0;
    let checksum = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const rawJenis = String(formData.get("jenis") ?? "audio");
      const rawBagian = String(formData.get("bagian") ?? "intip");
      const rawKunci = String(formData.get("kunci") ?? `${chapterId}-${rawBagian}`);
      const rawStatus = String(formData.get("status") ?? "final");

      jenis = rawJenis === "gambar" ? "gambar" : "audio";
      bagian = ALLOWED_PARTS.has(rawBagian) ? rawBagian : "umum";
      kunci = sanitizeFileSegment(rawKunci);
      status = rawStatus === "draf" ? "draf" : "final";

      if (!(file instanceof File) || file.size === 0) {
        return NextResponse.json(
          { error: "Berkas audio atau gambar wajib disertakan." },
          { status: 400 }
        );
      }

      const buf = Buffer.from(await file.arrayBuffer());
      ukuranBytes = buf.length;
      checksum = crypto.createHash("sha256").update(buf).digest("hex");

      const ext =
        path.extname(file.name) || (jenis === "audio" ? ".mp3" : ".webp");
      const safeName = `${sanitizeFileSegment(kunci)}-${Date.now().toString(36)}${ext}`;
      const chapterSeg = sanitizeFileSegment(chapterId);
      const uploadDir = path.join(
        resolveMediaUploadsRoot(),
        "media",
        chapterSeg
      );
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, safeName), buf);

      const cdnBase = process.env.MEDIA_CDN_BASE_URL?.trim()?.replace(/\/+$/, "");
      const urlPrefix = isPersistentUploadsOutsidePublic()
        ? "/api/uploads"
        : "/uploads";
      const relPath = `${urlPrefix}/media/${chapterSeg}/${safeName}`;
      url = cdnBase ? `${cdnBase}${relPath}` : relPath;
    } else {
      const body = (await req.json().catch(() => ({}))) as {
        jenis?: unknown;
        bagian?: unknown;
        kunci?: unknown;
        url?: unknown;
        status?: unknown;
        durasiMs?: unknown;
        ukuranBytes?: unknown;
      };

      jenis = body.jenis === "gambar" ? "gambar" : "audio";
      bagian =
        typeof body.bagian === "string" && ALLOWED_PARTS.has(body.bagian)
          ? body.bagian
          : "umum";
      kunci =
        typeof body.kunci === "string" && body.kunci.trim()
          ? sanitizeFileSegment(body.kunci.trim())
          : `${chapterId}-${bagian}`;
      status = body.status === "draf" ? "draf" : "final";
      url = typeof body.url === "string" ? body.url.trim() : "";
      durasiMs =
        typeof body.durasiMs === "number" ? Math.round(body.durasiMs) : null;
      ukuranBytes =
        typeof body.ukuranBytes === "number"
          ? Math.max(0, Math.round(body.ukuranBytes))
          : 0;

      if (!url) {
        return NextResponse.json(
          { error: "url aset wajib diisi saat mengirim metadata JSON." },
          { status: 400 }
        );
      }

      checksum = crypto
        .createHash("sha256")
        .update(`${chapterId}:${kunci}:${url}`)
        .digest("hex");
    }

    const existing = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.chapterId, chapterId));
    const sameKeyCount = existing.filter((a) => a.kunci === kunci).length;
    const versi = sameKeyCount + 1;

    const id = `ast_${crypto.randomUUID()}`;
    await db.insert(mediaAssets).values({
      id,
      chapterId,
      jenis,
      bagian,
      kunci,
      url,
      durasiMs,
      ukuranBytes,
      checksum,
      status,
      versi,
      uploadedByAdminId: auth.admin.id,
    });

    const readiness = await recomputeSingleChapterReadiness(chapterId);

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Mengunggah aset ${jenis} (${kunci} v${versi}, status: ${status}) pada bab "${chapter.title}"`,
      targetType: "media_asset",
      targetId: id,
      details: { chapterId, jenis, bagian, kunci, url, checksum, status, versi },
    });

    return NextResponse.json(
      {
        ok: true,
        readiness,
        asset: {
          id,
          chapterId,
          jenis,
          bagian,
          kunci,
          url,
          durasiMs,
          ukuranBytes,
          checksum,
          status,
          versi,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/chapters/[chapterId]/assets error:", err);
    return NextResponse.json(
      { error: "Gagal mengunggah aset audio atau gambar bab." },
      { status: 500 }
    );
  }
}

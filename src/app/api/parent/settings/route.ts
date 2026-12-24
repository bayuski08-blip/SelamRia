import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, parentSettings } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";

const VALID_LEVELS = new Set(["paud", "tka", "tkb"]);

function formatSettingsResponse(
  row:
    | {
        reducedMotion: boolean;
        soundEnabled: boolean;
        selectedLevelId: string | null;
        selectedAvatarId: string | null;
        updatedAt: Date;
      }
    | undefined
) {
  return {
    reducedMotion: row?.reducedMotion ?? false,
    soundEnabled: row?.soundEnabled ?? true,
    selectedLevelId: row?.selectedLevelId ?? "paud",
    selectedAvatarId: row?.selectedAvatarId ?? "dugong-duma",
    updatedAt: row?.updatedAt ?? null,
  };
}

export async function GET() {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { sessionKey, isNew } = await resolveSessionKey(false);

    if (isNew) {
      return NextResponse.json(formatSettingsResponse(undefined));
    }

    const [row] = await db
      .select()
      .from(parentSettings)
      .where(eq(parentSettings.sessionKey, sessionKey))
      .limit(1);

    return NextResponse.json(formatSettingsResponse(row));
  } catch (err) {
    console.error("GET /api/parent/settings error:", err);
    return NextResponse.json(
      { error: "Gagal memuat pengaturan orang tua" },
      { status: 500 }
    );
  }
}

async function handleUpsert(request: Request) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const body = (await request.json().catch(() => null)) as {
      reducedMotion?: boolean;
      soundEnabled?: boolean;
      selectedLevelId?: string;
      selectedAvatarId?: string;
    } | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Payload pengaturan tidak valid" },
        { status: 400 }
      );
    }

    if (
      body.selectedLevelId !== undefined &&
      !VALID_LEVELS.has(body.selectedLevelId)
    ) {
      return NextResponse.json(
        { error: "Jenjang tidak valid" },
        { status: 400 }
      );
    }

    const { sessionKey, isNew } = await resolveSessionKey(true);
    const [existing] = await db
      .select()
      .from(parentSettings)
      .where(eq(parentSettings.sessionKey, sessionKey))
      .limit(1);

    const nextReducedMotion =
      typeof body.reducedMotion === "boolean"
        ? body.reducedMotion
        : existing?.reducedMotion ?? false;
    const nextSoundEnabled =
      typeof body.soundEnabled === "boolean"
        ? body.soundEnabled
        : existing?.soundEnabled ?? true;
    const nextLevelId =
      typeof body.selectedLevelId === "string"
        ? body.selectedLevelId
        : existing?.selectedLevelId ?? "paud";
    const nextAvatarId =
      typeof body.selectedAvatarId === "string" &&
      body.selectedAvatarId.trim().length > 0
        ? body.selectedAvatarId.trim()
        : existing?.selectedAvatarId ?? "dugong-duma";

    const now = new Date();
    if (!existing) {
      await db
        .insert(parentSettings)
        .values({
          id: sessionKey,
          parentId: null,
          sessionKey,
          reducedMotion: nextReducedMotion,
          soundEnabled: nextSoundEnabled,
          selectedLevelId: nextLevelId,
          selectedAvatarId: nextAvatarId,
          updatedAt: now,
        })
        .onConflictDoNothing();
    } else {
      await db
        .update(parentSettings)
        .set({
          reducedMotion: nextReducedMotion,
          soundEnabled: nextSoundEnabled,
          selectedLevelId: nextLevelId,
          selectedAvatarId: nextAvatarId,
          updatedAt: now,
        })
        .where(eq(parentSettings.sessionKey, sessionKey));
    }

    const [updated] = await db
      .select()
      .from(parentSettings)
      .where(eq(parentSettings.sessionKey, sessionKey))
      .limit(1);

    const res = NextResponse.json({
      ...formatSettingsResponse(updated),
      saved: true,
    });
    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("PUT /api/parent/settings error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pengaturan orang tua" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return handleUpsert(request);
}

export async function PATCH(request: Request) {
  return handleUpsert(request);
}

export async function POST(request: Request) {
  return handleUpsert(request);
}

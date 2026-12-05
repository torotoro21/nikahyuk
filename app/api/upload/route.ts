import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import {
  isSupabaseConfigured,
  supabaseUploadFile,
} from "@/lib/supabase";
import {
  addPreweddingPhotos,
  getDatabase,
  updateGifts,
  updateWeddingInfo,
} from "@/lib/db";
import type { PreweddingPhoto } from "@/lib/types";

export const dynamic = "force-dynamic";

function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR || "./public/uploads";
  return path.resolve(process.cwd(), configured);
}

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawFile = searchParams.get("file") || "";
    const safeName = path.basename(rawFile);
    if (!safeName) {
      return new NextResponse("Missing file parameter", { status: 400 });
    }
    const uploadDir = getUploadDir();
    const targetPath = path.join(uploadDir, safeName);
    const buffer = await fs.readFile(targetPath);
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("File not found", { status: 404 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    }

    const ctx = {
      actorName: session.name,
      coupleCode: session.coupleCode,
    };

    const formData = await request.formData();
    const kind = String(formData.get("kind") || "qris");

    const multiFiles = formData
      .getAll("files")
      .filter((f): f is File => f instanceof File);
    const singleFile = formData.get("file");
    const files: File[] =
      multiFiles.length > 0
        ? multiFiles
        : singleFile instanceof File
        ? [singleFile]
        : [];

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No image file uploaded" },
        { status: 400 }
      );
    }

    const useSupabase = isSupabaseConfigured();
    const uploadDir = useSupabase ? "" : getUploadDir();
    if (!useSupabase) {
      await fs.mkdir(uploadDir, { recursive: true });
    }

    const savedUrls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith("image/")) {
        return NextResponse.json(
          { error: "Only image files are allowed" },
          { status: 400 }
        );
      }
      const extFromName = path.extname(file.name).toLowerCase();
      const safeExt =
        extFromName && MIME_BY_EXT[extFromName] ? extFromName : ".png";
      const prefix =
        kind === "prewedding"
          ? "prewedding"
          : kind === "background"
          ? "bg"
          : "qris";
      const filename = `${prefix}-${Date.now()}-${crypto
        .randomBytes(2)
        .toString("hex")}${safeExt}`;
      const bytes = Buffer.from(await file.arrayBuffer());
      if (useSupabase) {
        const publicUrl = await supabaseUploadFile(
          filename,
          bytes,
          file.type || MIME_BY_EXT[safeExt] || "image/png"
        );
        savedUrls.push(publicUrl);
      } else {
        await fs.writeFile(path.join(uploadDir, filename), bytes);
        savedUrls.push(`/uploads/${filename}`);
      }
    }

    if (kind === "prewedding") {
      const newPhotos: PreweddingPhoto[] = savedUrls.map((url) => ({
        id: `pho_${Date.now().toString(36)}_${crypto
          .randomBytes(2)
          .toString("hex")}`,
        url,
        isCover: false,
        uploadedAt: new Date().toISOString(),
      }));
      const db = await addPreweddingPhotos(newPhotos, ctx);
      return NextResponse.json({ urls: savedUrls, url: savedUrls[0], db });
    }

    if (kind === "background") {
      const current = await getDatabase(session.coupleCode);
      const db = await updateWeddingInfo(
        {
          invitationConfig: {
            ...current.wedding.invitationConfig,
            backgroundStyle: "image",
            backgroundImageUrl: savedUrls[0],
          },
        },
        ctx
      );
      return NextResponse.json({ url: savedUrls[0], db });
    }

    const db = await updateGifts({ qrisImageUrl: savedUrls[0] }, ctx);
    return NextResponse.json({ url: savedUrls[0], db });
  } catch (error) {
    console.error("Failed to upload image:", error);
    return NextResponse.json(
      { error: "Failed to upload file" },
      { status: 500 }
    );
  }
}

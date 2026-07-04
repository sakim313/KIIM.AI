import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { ingestDocument } from "@/lib/rag";

export async function POST(req: NextRequest) {
  try {
    const { title, text } = await req.json();

    if (!title || !text) {
      return NextResponse.json({ error: "title dan text wajib diisi" }, { status: 400 });
    }

    const document = await db.document.create({
      data: { title, sourceType: "manual" },
    });

    const { chunkCount } = await ingestDocument({ documentId: document.id, title, text });

    await db.document.update({ where: { id: document.id }, data: { chunkCount } });

    return NextResponse.json({ documentId: document.id, chunkCount });
  } catch (err) {
    console.error("[KIM AI] /api/ingest error:", err);
    return NextResponse.json({ error: "Gagal memproses dokumen" }, { status: 500 });
  }
}

export async function GET() {
  const documents = await db.document.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ documents });
}

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { retrieveContext } from "@/lib/rag";
import { generateAnswer } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { message, conversationId } = await req.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Pesan tidak boleh kosong" }, { status: 400 });
    }

    // 1. Ensure a conversation exists
    const conversation = conversationId
      ? await db.conversation.findUnique({ where: { id: conversationId } })
      : await db.conversation.create({ data: { title: message.slice(0, 60) } });

    if (!conversation) {
      return NextResponse.json({ error: "Percakapan tidak ditemukan" }, { status: 404 });
    }

    // 2. Save the user's message
    await db.message.create({
      data: { conversationId: conversation.id, role: "USER", content: message },
    });

    // 3. Retrieve prior turns for short-term memory
    const priorMessages = await db.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "asc" },
      take: 20,
    });

    // 4. RAG: retrieve relevant knowledge-base chunks from the vector DB
    const context = await retrieveContext(message);

    // 5. Ask Gemini, grounded in the retrieved context
    const answer = await generateAnswer({
      question: message,
      context,
      history: priorMessages
        .filter((m) => m.role !== "SYSTEM")
        .map((m) => ({ role: m.role === "USER" ? "user" : "model", text: m.content })),
    });

    // 6. Save the assistant's answer, along with which sources grounded it
    const saved = await db.message.create({
      data: {
        conversationId: conversation.id,
        role: "ASSISTANT",
        content: answer,
        sourceChunks: context,
      },
    });

    return NextResponse.json({
      conversationId: conversation.id,
      message: { id: saved.id, role: "ASSISTANT", content: answer, sourceChunks: context },
    });
  } catch (err) {
    console.error("[KIM AI] /api/chat error:", err);
    return NextResponse.json({ error: "Terjadi kesalahan pada server" }, { status: 500 });
  }
}

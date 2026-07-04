"use client";

import { useState, useRef, useEffect } from "react";
import { ChatMessage, type ChatMessageData } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { PipelineTrace } from "@/components/PipelineTrace";

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function handleSend(text: string) {
    const userMessage: ChatMessageData = { id: crypto.randomUUID(), role: "USER", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, conversationId }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Gagal mendapatkan jawaban");

      setConversationId(data.conversationId);
      setMessages((prev) => [...prev, data.message]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "ASSISTANT",
          content: "Maaf, terjadi kesalahan saat menghubungi KIM AI. Coba lagi sebentar lagi.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex h-dvh flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-ink-line px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-beacon/40 bg-beacon/10">
            <div className="h-2 w-2 rounded-full bg-beacon" />
          </div>
          <div>
            <h1 className="font-display text-lg italic tracking-tight text-paper">KIM AI</h1>
            <p className="text-[11px] text-mist">Asisten pengetahuan internal &middot; Gemini + RAG</p>
          </div>
        </div>
        <PipelineTrace active={loading} />
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-5">
          {messages.length === 0 && (
            <div className="mt-20 flex flex-col items-center gap-3 text-center">
              <p className="font-display text-2xl italic text-paper/90">
                Tanya apa saja dari knowledge base kamu.
              </p>
              <p className="max-w-sm text-sm text-mist">
                KIM AI mencari jawaban di dokumen yang sudah kamu simpan, lalu meminta Gemini
                merangkumnya jadi jawaban yang spesifik.
              </p>
            </div>
          )}

          {messages.map((m) => (
            <ChatMessage key={m.id} message={m} />
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-tl-sm border border-ink-line bg-ink-soft px-4 py-3">
                <div className="flex gap-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-mist" style={{ animationDelay: "0ms" }} />
                  <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-mist" style={{ animationDelay: "150ms" }} />
                  <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-mist" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-ink-line px-6 py-4">
        <div className="mx-auto max-w-2xl">
          <ChatInput onSend={handleSend} disabled={loading} />
        </div>
      </div>
    </main>
  );
}

"use client";

import ReactMarkdown from "react-markdown";

export interface ChatMessageData {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  sourceChunks?: string[] | null;
}

export function ChatMessage({ message }: { message: ChatMessageData }) {
  const isUser = message.role === "USER";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[75%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1.5`}>
        <div
          className={
            isUser
              ? "rounded-2xl rounded-tr-sm bg-beacon/10 border border-beacon/30 px-4 py-3 text-paper"
              : "rounded-2xl rounded-tl-sm bg-ink-soft border border-ink-line px-4 py-3 text-paper"
          }
        >
          {isUser ? (
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-p:text-paper">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && message.sourceChunks && message.sourceChunks.length > 0 && (
          <details className="group px-1">
            <summary className="cursor-pointer text-[11px] font-mono uppercase tracking-wide text-signal/80 hover:text-signal">
              {message.sourceChunks.length} sumber digunakan
            </summary>
            <div className="mt-2 flex flex-col gap-1.5">
              {message.sourceChunks.map((chunk, i) => (
                <p
                  key={i}
                  className="rounded-md border border-ink-line bg-ink/60 px-3 py-2 text-xs text-mist line-clamp-3"
                >
                  {chunk}
                </p>
              ))}
            </div>
          </details>
        )}
      </div>
    </div>
  );
}

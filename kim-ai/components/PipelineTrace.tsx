"use client";

const STAGES = ["Pertanyaan", "Knowledge Base", "Vector DB", "Gemini"] as const;

export function PipelineTrace({ active }: { active: boolean }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-mist">
      {STAGES.map((stage, i) => (
        <div key={stage} className="flex items-center gap-2">
          <div className="relative flex items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                active ? "bg-beacon animate-pulse-dot" : "bg-ink-line"
              }`}
              style={{ animationDelay: `${i * 180}ms` }}
            />
            <span className={active ? "text-mist" : "text-mist/40"}>{stage}</span>
          </div>
          {i < STAGES.length - 1 && (
            <span className="text-ink-line">&rarr;</span>
          )}
        </div>
      ))}
    </div>
  );
}

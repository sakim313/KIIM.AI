# KIM AI

Asisten pengetahuan internal berbasis RAG (Retrieval-Augmented Generation).

**Alur:** User → Knowledge Base → Vector Database (ChromaDB) → Gemini → Jawaban spesifik

## Stack

| Bagian    | Teknologi              |
|-----------|-------------------------|
| Frontend  | Next.js 14 (App Router) |
| Backend   | Next.js API Routes      |
| Database  | PostgreSQL + Prisma     |
| LLM       | Gemini (Google AI Studio) |
| RAG store | ChromaDB                |

## 1. Prasyarat

- Node.js 18+
- PostgreSQL berjalan (lokal atau cloud, misal Supabase/Neon)
- ChromaDB berjalan, cara termudah lewat Docker:
  ```bash
  docker run -p 8000:8000 chromadb/chroma
  ```
- API key Gemini dari [Google AI Studio](https://aistudio.google.com/app/apikey)

## 2. Install

```bash
npm install
cp .env.example .env
```

Isi `.env` dengan `DATABASE_URL`, `GEMINI_API_KEY`, dan `CHROMA_URL` milikmu.

## 3. Setup database

```bash
npx prisma migrate dev --name init
```

## 4. Jalankan

```bash
npm run dev
```

Buka http://localhost:3000

## 5. Menambahkan dokumen ke knowledge base

Kirim POST ke `/api/ingest`:

```bash
curl -X POST http://localhost:3000/api/ingest \
  -H "Content-Type: application/json" \
  -d '{"title": "Kebijakan Cuti", "text": "Isi dokumen di sini..."}'
```

Dokumen akan otomatis di-chunk, di-embed, dan disimpan ke ChromaDB. Setelah itu
pertanyaan di chat akan mengambil potongan relevan dari dokumen ini sebagai konteks
sebelum dijawab oleh Gemini.

## Struktur proyek

```
kim-ai/
├── app/
│   ├── api/
│   │   ├── chat/route.ts      # endpoint chat (RAG + Gemini)
│   │   └── ingest/route.ts    # endpoint upload dokumen ke knowledge base
│   ├── layout.tsx
│   ├── page.tsx                # UI chat
│   └── globals.css
├── components/
│   ├── ChatMessage.tsx
│   ├── ChatInput.tsx
│   └── PipelineTrace.tsx       # indikator visual alur RAG
├── lib/
│   ├── db.ts                   # Prisma client
│   ├── gemini.ts                # wrapper Gemini (chat + embedding)
│   └── rag.ts                   # chunking, ingest, retrieval ChromaDB
└── prisma/schema.prisma
```

## Deploy

- **Frontend + Backend**: Vercel (satu deploy karena API routes menyatu dengan Next.js)
- **PostgreSQL**: Supabase / Neon / Railway
- **ChromaDB**: Chroma Cloud, atau self-host di VM/Railway dengan Docker

Setelah deploy, kamu akan mendapat satu link (misalnya `https://kim-ai.vercel.app`)
yang bisa dibuka kapan saja — itulah "link login" untuk memakai KIM AI.

import { ChromaClient, type Collection } from "chromadb";
import { v4 as uuid } from "uuid";
import { embedBatch, embedText } from "./gemini";

const client = new ChromaClient({ path: process.env.CHROMA_URL ?? "http://localhost:8000" });
const COLLECTION_NAME = process.env.CHROMA_COLLECTION ?? "kim_ai_knowledge_base";

let collectionCache: Collection | null = null;

async function getCollection(): Promise<Collection> {
  if (collectionCache) return collectionCache;
  collectionCache = await client.getOrCreateCollection({ name: COLLECTION_NAME });
  return collectionCache;
}

/**
 * Split raw text into overlapping chunks so each embedded piece stays small
 * enough to be retrieved precisely, while overlap avoids cutting ideas in half.
 */
export function chunkText(text: string, chunkSize = 800, overlap = 150): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    const end = Math.min(start + chunkSize, clean.length);
    chunks.push(clean.slice(start, end));
    start += chunkSize - overlap;
  }
  return chunks;
}

interface IngestParams {
  documentId: string;
  title: string;
  text: string;
}

/** Step: Knowledge Base -> Vector Database. Chunks + embeds + stores a document. */
export async function ingestDocument({ documentId, title, text }: IngestParams) {
  const chunks = chunkText(text);
  if (chunks.length === 0) return { chunkCount: 0 };

  const embeddings = await embedBatch(chunks);
  const collection = await getCollection();

  await collection.add({
    ids: chunks.map(() => uuid()),
    embeddings,
    documents: chunks,
    metadatas: chunks.map((_, i) => ({ documentId, title, chunkIndex: i })),
  });

  return { chunkCount: chunks.length };
}

/** Step: Vector Database -> retrieve relevant chunks for a user question. */
export async function retrieveContext(query: string, topK = 4): Promise<string[]> {
  const collection = await getCollection();
  const queryEmbedding = await embedText(query);

  const result = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: topK,
  });

  return result.documents?.[0]?.filter((d): d is string => Boolean(d)) ?? [];
}

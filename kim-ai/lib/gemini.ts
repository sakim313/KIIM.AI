import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("[KIM AI] GEMINI_API_KEY belum diset di .env");
}

const genAI = new GoogleGenerativeAI(apiKey ?? "");

const CHAT_MODEL = process.env.GEMINI_MODEL ?? "gemini-1.5-flash";
const EMBED_MODEL = process.env.GEMINI_EMBEDDING_MODEL ?? "text-embedding-004";

/**
 * Embed a single piece of text into a vector, used both when ingesting
 * documents into ChromaDB and when embedding the user's query at retrieval time.
 */
export async function embedText(text: string): Promise<number[]> {
  const model = genAI.getGenerativeModel({ model: EMBED_MODEL });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

export async function embedBatch(texts: string[]): Promise<number[][]> {
  // Gemini's batchEmbedContents keeps this efficient for ingesting many chunks
  const model = genAI.getGenerativeModel({ model: EMBED_MODEL });
  const result = await model.batchEmbedContents({
    requests: texts.map((text) => ({
      content: { role: "user", parts: [{ text }] },
      model: `models/${EMBED_MODEL}`,
    })),
  });
  return result.embeddings.map((e) => e.values);
}

interface GenerateAnswerParams {
  question: string;
  context: string[]; // retrieved knowledge-base chunks
  history?: { role: "user" | "model"; text: string }[];
}

const SYSTEM_INSTRUCTION = `Kamu adalah KIM AI, asisten pengetahuan internal.
Jawab HANYA berdasarkan konteks yang diberikan di bawah, dengan bahasa yang jelas dan ringkas.
Jika jawabannya tidak ada di dalam konteks, katakan dengan jujur bahwa informasi tersebut
tidak ditemukan di knowledge base, jangan mengarang jawaban.`;

/**
 * Generate a grounded answer from Gemini using retrieved RAG context.
 * This is the final step of: User -> Knowledge Base -> Vector DB -> Gemini -> Jawaban spesifik
 */
export async function generateAnswer({ question, context, history = [] }: GenerateAnswerParams) {
  const model = genAI.getGenerativeModel({
    model: CHAT_MODEL,
    systemInstruction: SYSTEM_INSTRUCTION,
  });

  const contextBlock = context.length
    ? context.map((c, i) => `[Sumber ${i + 1}]\n${c}`).join("\n\n")
    : "(Tidak ada konteks relevan ditemukan di knowledge base.)";

  const prompt = `Konteks dari knowledge base:\n${contextBlock}\n\nPertanyaan pengguna: ${question}`;

  const chat = model.startChat({
    history: history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })),
  });

  const result = await chat.sendMessage(prompt);
  return result.response.text();
}

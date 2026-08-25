import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import { buildStore } from "./utils/store";
import { search } from "./utils/search";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function embed(text: string): Promise<number[]> {
  const response = await genAI.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
  });
  return response.embeddings?.[0]?.values ?? [];
}

// Your chunking function from before
export function chunkByHeading(
  text: string,
  maxSize = 400,
  overlap = 50,
): string[] {
  const sections = text
    .split(/(?=^## )/m)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const finalChunks: string[] = [];
  for (const section of sections) {
    finalChunks.push(...splitLongChunk(section, maxSize, overlap));
  }
  return finalChunks;
}

export function splitLongChunk(
  text: string,
  maxSize: number,
  overlap: number,
): string[] {
  if (text.length <= maxSize) return [text];
  const pieces: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = start + maxSize;
    pieces.push(text.slice(start, end));
    start = end - overlap;
  }
  return pieces;
}

async function main() {
  const query = "how do I fix a port conflict?";
  // 1. RETRIEVE: Get the top 2 matching chunks
  const store = await buildStore("./sample-docs/project-guide.md");
  const results = await search(store, query, 2);

  // 2. AUGMENT: Format the context string and build the prompt
  const context = results.map((r) => r.text).join("\n\n---\n\n");

  const prompt = `
    You are a helpful assistant. Answer the user's question using ONLY the provided context below.      
    If the answer cannot be found in the context, say "I don't know based on the provided documentation.
  "

    Context:
    ${context}
  
    User Question:
    ${query}
    `;

  // 3. GENERATE: Call the model with the augmented prompt
  const response = await genAI.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  // 4. Output the final answer
  console.log("=== Final Answer ===");
  console.log(response.text);
}

main();

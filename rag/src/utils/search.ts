import { embed } from "..";
import type { StoredChunk } from "./store";

export function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0,
    magnitudeA = 0,
    magnitudeB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }
  return dotProduct / (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
}

export async function search(
  store: StoredChunk[],
  query: string,
  topK = 2,
): Promise<StoredChunk[]> {
  const queryEmbedding = await embed(query);

  const scored = store.map((chunk) => ({
    ...chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score); // highest similarity first

  console.log("scored content ", scored.slice(0, topK));
  return scored.slice(0, topK);
}

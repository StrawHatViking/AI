import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function cosineSimilarity(a: number[], b: number[]): number {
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

async function embed(text: string): Promise<number[]> {
  const response = await genAI.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
  });
  return response.embeddings?.[0]?.values ?? [];
}

async function main() {
  const query = "How do I connect to MongoDB?";

  const candidates = [
    "Setting up a database connection",
    "What's the best pizza topping?",
    "How to configure a Node.js server",
    "My favorite football team lost yesterday",
    "MongoDB Atlas connection string setup",
  ];

  const queryEmbedding = await embed(query);

  for (const candidate of candidates) {
    const candidateEmbedding = await embed(candidate);
    const score = cosineSimilarity(queryEmbedding, candidateEmbedding);
    console.log(`${score.toFixed(3)} — "${candidate}"`);
  }
}

main();

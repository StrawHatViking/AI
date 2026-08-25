import fs from "fs";
import { chunkByHeading, embed } from "..";

export type StoredChunk = {
  text: string;
  embedding: number[];
};

export async function buildStore(filePath: string): Promise<StoredChunk[]> {
  const doc = fs.readFileSync(filePath, "utf-8");
  const chunks = chunkByHeading(doc);

  const store: StoredChunk[] = [];
  for (const chunk of chunks) {
    const embedding = await embed(chunk);
    store.push({ text: chunk, embedding });
  }

  return store;
}

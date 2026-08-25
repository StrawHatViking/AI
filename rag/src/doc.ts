import fs from "fs";

// function fixedSizeChunk(text: string, chunkSize: number): string[] {
//   const chunks: string[] = [];
//   for (let i = 0; i < text.length; i += chunkSize) {
//     chunks.push(text.slice(i, i + chunkSize));
//   }
//   return chunks;
// }

// const doc = fs.readFileSync("./sample-docs/project-guide.md", "utf-8");
// const chunks = fixedSizeChunk(doc, 300);

// chunks.forEach((chunk, i) => {
//   console.log(`--- Chunk ${i + 1} ---`);
//   console.log(chunk);
//   console.log();
// });

/*
function chunkByHeading(text: string): string[] {
  // Split right before every line starting with "## "
  const sections = text.split(/(?=^## )/m);
  return sections.map((s) => s.trim()).filter((s) => s.length > 0);
}

const doc = fs.readFileSync("./sample-docs/project-guide.md", "utf-8");
const chunks = chunkByHeading(doc);

console.log(`Total chunks: ${chunks.length}\n`);

chunks.forEach((chunk, i) => {
  console.log(`--- Chunk ${i + 1} ---`);
  console.log(chunk);
  console.log();
});
*/

function splitLongChunk(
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

function chunkByHeading(text: string, maxSize = 400, overlap = 50): string[] {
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

const doc = fs.readFileSync("./sample-docs/project-guide.md", "utf-8");

// Temporarily use a small maxSize to FORCE a split, just to see overlap happen
const chunks = chunkByHeading(doc);

console.log(`Total chunks: ${chunks.length}\n`);
chunks.forEach((chunk, i) => {
  console.log(`--- Chunk ${i + 1} (length: ${chunk.length}) ---`);
  console.log(chunk);
  console.log();
});

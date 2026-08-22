import fs from "fs";
import path from "path";
import { z } from "zod";

const readFileSchema = z.object({ path: z.string() });
const listFilesSchema = z.object({ dir: z.string() });
const searchFilesSchema = z.object({ dir: z.string(), keyword: z.string() });

const BLOCKED_PATTERNS = [".env", ".git", "node_modules", "secret"];

function isBlocked(filePath: string): boolean {
  return BLOCKED_PATTERNS.some((pattern) => filePath.includes(pattern));
}

// Recursively walk a directory, collecting all file paths
function walkDirectory(dir: string): string[] {
  let results: string[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (isBlocked(fullPath)) continue; // skip blocked files/folders entirely

    if (entry.isDirectory()) {
      results = results.concat(walkDirectory(fullPath)); // recursive call — walk into subfolder
    } else {
      results.push(fullPath);
    }
  }

  return results;
}

export const toolImplementations: Record<
  string,
  (args: unknown) => Promise<string>
> = {
  readFile: async (args) => {
    const result = readFileSchema.safeParse(args);
    if (!result.success)
      return `Error: invalid input - ${JSON.stringify(result.error.issues)}`;
    if (isBlocked(result.data.path))
      return `Error: access to this file is restricted.`;

    try {
      return fs.readFileSync(result.data.path, "utf-8");
    } catch (err: any) {
      return `Error: could not read file - ${err.message}`;
    }
  },

  listFiles: async (args) => {
    const result = listFilesSchema.safeParse(args);
    if (!result.success)
      return `Error: invalid input - ${JSON.stringify(result.error.issues)}`;

    try {
      const files = fs.readdirSync(result.data.dir);
      return files.join("\n");
    } catch (err: any) {
      return `Error: could not list directory - ${err.message}`;
    }
  },

  searchFiles: async (args) => {
    const result = searchFilesSchema.safeParse(args);
    if (!result.success)
      return `Error: invalid input - ${JSON.stringify(result.error.issues)}`;

    try {
      const allFiles = walkDirectory(result.data.dir);
      const matches: string[] = [];

      for (const filePath of allFiles) {
        const content = fs.readFileSync(filePath, "utf-8");
        const lines = content.split("\n");

        lines.forEach((line, index) => {
          if (line.includes(result.data.keyword)) {
            matches.push(`${filePath}:${index + 1}: ${line.trim()}`);
          }
        });
      }

      if (matches.length === 0) return "No matches found.";
      return matches.slice(0, 50).join("\n"); // cap results to avoid huge output
    } catch (err: any) {
      return `Error: search failed - ${err.message}`;
    }
  },
};

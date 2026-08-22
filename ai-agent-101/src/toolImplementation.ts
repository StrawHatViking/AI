import z from "zod/v3";
import fs from "fs";
import { zodToJsonSchema } from "zod-to-json-schema";

const readFileSchema = z.object({ path: z.string() });
const listFilesSchema = z.object({ dir: z.string() });
const httpRequestSchema = z.object({
  url: z.string().url(),
  method: z.enum(["GET", "POST", "PUT", "DELETE"]),
});
export const finalAnswerSchema = z.object({
  status: z.enum(["success", "failure"]),
  summary: z.string(),
  stepsTaken: z.array(z.string()),
});

export const finalAnswerJsonSchema = zodToJsonSchema(
  finalAnswerSchema,
  "finalAnswer",
);

export const toolImplementations: Record<
  string,
  (args: unknown) => Promise<string>
> = {
  readFile: async (args) => {
    const result = readFileSchema.safeParse(args);
    if (!result.success) {
      return `Error: invalid input - ${JSON.stringify(result.error.issues)}`;
    }
    // Block sensitive files
    const blockedPatterns = [".env", ".git", "node_modules", "secret"];
    if (blockedPatterns.some((pattern) => result.data.path.includes(pattern))) {
      return `Error: access to this file is restricted for security reasons.`;
    }

    try {
      return fs.readFileSync(result.data.path, "utf-8");
    } catch (err: any) {
      return `Error: could not read file - ${err.message}`;
    }
  },

  listFiles: async (args) => {
    const result = listFilesSchema.safeParse(args);
    if (!result.success) {
      return `Error: invalid input - ${JSON.stringify(result.error.issues)}`;
    }
    try {
      const files = fs.readdirSync(result.data.dir);
      return files.join("\n");
    } catch (err: any) {
      return `Error: could not list directory - ${err.message}`;
    }
  },

  httpRequest: async (args) => {
    const result = httpRequestSchema.safeParse(args);
    if (!result.success) {
      return `Error: invalid input - ${JSON.stringify(result.error.issues)}`;
    }

    try {
      const response = await fetch(result.data.url, {
        method: result.data.method,
        signal: AbortSignal.timeout(5000), // force a timeout after 5 seconds
      });

      if (!response.ok) {
        return `Error: request failed with status ${response.status}`;
      }

      const text = await response.text();
      return text.slice(0, 1000); // avoid flooding the model with huge responses
    } catch (err: any) {
      return `Error: request failed - ${err.message}`;
    }
  },
};

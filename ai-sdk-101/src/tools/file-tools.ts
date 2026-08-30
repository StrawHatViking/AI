import { tool } from "ai";
import { z } from "zod";
import {
  executeCommandImpl,
  listFilesImpl,
  readFileImpl,
  replaceFileContentImpl,
  searchCodeImpl,
  writeFileImpl,
} from "./implementation.js";


export const listFilesTool = tool({
  description: "List all files in a directory recursively",
  inputSchema: z.object({
    directory: z.string().default(".").describe("Directory path"),
  }),
  execute: async ({ directory }) => listFilesImpl(directory),
});

export const readFileTool = tool({
  description:
    "Read contents of a file with line numbers (supports startLine and endLine for specific sections)",
  inputSchema: z.object({
    filePath: z.string().describe("Path to the file"),
    startLine: z
      .number()
      .optional()
      .describe("Optional start line (1-indexed)"),
    endLine: z.number().optional().describe("Optional end line (1-indexed)"),
  }),
  execute: async ({ filePath, startLine, endLine }) =>
    readFileImpl(filePath, startLine, endLine),
});

export const writeFileTool = tool({
  description: "Create or overwrite a file with new content (use only for brand new files)",
  inputSchema: z.object({
    filePath: z.string().describe("Path to the file"),
    content: z.string().describe("Content to write"),
  }),
  execute: async ({ filePath, content }) => writeFileImpl(filePath, content),
});

export const replaceFileContentTool = tool({
  description:
    "Modify an existing file by replacing an exact snippet of target content with new replacement content. The target content must match uniquely.",
  inputSchema: z.object({
    filePath: z.string().describe("Path to the target file"),
    targetContent: z
      .string()
      .describe("Exact existing content to replace (must match exactly one instance in file)"),
    replacementContent: z
      .string()
      .describe("New content to insert in place of target content"),
  }),
  execute: async ({ filePath, targetContent, replacementContent }) =>
    replaceFileContentImpl(filePath, targetContent, replacementContent),
});

export const searchCodeTool = tool({
  description: "Search for a keyword or regex pattern across files",
  inputSchema: z.object({
    pattern: z.string().describe("Keyword or regex pattern"),
    directory: z.string().default(".").describe("Directory to search"),
  }),
  execute: async ({ pattern, directory }) => searchCodeImpl(pattern, directory),
});

export const executeCommandTool = tool({
  description:
    "Execute a shell command (e.g. 'npm test', 'npx tsc --noEmit', 'ls', 'git status') with safe timeout and sandboxing.",
  inputSchema: z.object({
    command: z.string().describe("Shell command string to execute"),
    cwd: z
      .string()
      .default(".")
      .describe("Working directory for command execution"),
  }),
  execute: async ({ command, cwd }) => executeCommandImpl(command, cwd),
});



import fs from "fs";
import path from "path";

const BLOCKED_FILES = [".env", ".git", "node_modules"];

export function isBlocked(targetPath: string): boolean {
  return BLOCKED_FILES.some((b) => targetPath.includes(b));
}

// 1. List Files Implementation
export async function listFilesImpl(directory = ".") {
  try {
    const getFiles = (dir: string): string[] => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      let files: string[] = [];
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (isBlocked(fullPath)) continue;
        if (entry.isDirectory()) {
          files = files.concat(getFiles(fullPath));
        } else {
          files.push(fullPath);
        }
      }
      return files;
    };

    const files = getFiles(directory);
    return { success: true, count: files.length, files };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 2. Read File Implementation (with startLine & endLine!)
export async function readFileImpl(
  filePath: string,
  startLine?: number,
  endLine?: number,
) {
  try {
    if (isBlocked(filePath)) {
      return { success: false, error: "Access to this file is restricted." };
    }
    if (!fs.existsSync(filePath)) {
      return { success: false, error: `File not found at: ${filePath}` };
    }

    const content = fs.readFileSync(filePath, "utf-8");
    const allLines = content.split("\n");

    const from = Math.max(1, startLine ?? 1);
    const to = Math.min(allLines.length, endLine ?? allLines.length);

    const selectedLines = allLines.slice(from - 1, to);
    const formatted = selectedLines
      .map((line, idx) => `${from + idx}: ${line}`)
      .join("\n");

    return {
      success: true,
      filePath,
      totalLines: allLines.length,
      linesReturned: `${from}-${to}`,
      content: formatted,
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 3. Write File Implementation
export async function writeFileImpl(filePath: string, content: string) {
  try {
    if (isBlocked(filePath)) {
      return { success: false, error: "Modifying this file is restricted." };
    }
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, content, "utf-8");
    return {
      success: true,
      message: `Successfully wrote ${content.length} characters to ${filePath}`,
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 4. Search Code Implementation
export async function searchCodeImpl(pattern: string, directory = ".") {
  try {
    const results: { file: string; line: number; text: string }[] = [];
    const regex = new RegExp(pattern, "i");

    const searchDir = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (isBlocked(fullPath)) continue;

        if (entry.isDirectory()) {
          searchDir(fullPath);
        } else {
          const content = fs.readFileSync(fullPath, "utf-8");
          const lines = content.split("\n");
          lines.forEach((line, idx) => {
            if (regex.test(line)) {
              results.push({
                file: fullPath,
                line: idx + 1,
                text: line.trim(),
              });
            }
          });
        }
      }
    };

    searchDir(directory);
    return {
      success: true,
      matchCount: results.length,
      matches: results.slice(0, 30),
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 5. Exact Search-and-Replace File Modification
export async function replaceFileContentImpl(
  filePath: string,
  targetContent: string,
  replacementContent: string,
) {
  try {
    if (isBlocked(filePath)) {
      return { success: false, error: "Modifying this file is restricted." };
    }
    if (!fs.existsSync(filePath)) {
      return { success: false, error: `File not found at: ${filePath}` };
    }

    const content = fs.readFileSync(filePath, "utf-8");

    // Count occurrences safely without regex
    const occurrences = content.split(targetContent).length - 1;

    if (occurrences === 0) {
      return {
        success: false,
        error:
          "Target content was not found in the file. Ensure exact matching including whitespace and line breaks.",
      };
    }

    if (occurrences > 1) {
      return {
        success: false,
        error: `Found ${occurrences} exact matches for target content. Provide more surrounding context lines to make the replacement unique.`,
      };
    }

    // Exactly 1 match found: safe to replace
    const updatedContent = content.replace(targetContent, replacementContent);
    fs.writeFileSync(filePath, updatedContent, "utf-8");

    return {
      success: true,
      message: `Successfully replaced target content in ${filePath}.`,
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 6. Safe Shell Command Execution Tool
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const BLOCKED_COMMANDS = [
  /rm\s+-rf\s+\//,
  /sudo/,
  /shutdown/,
  /:\(\)\{\s*:\|:&\s*\};:/,
];

function truncateTail(text: string, maxLines = 150): string {
  if (!text) return "";
  const lines = text.split("\n");
  if (lines.length <= maxLines) return text;
  return (
    `[... ${lines.length - maxLines} lines truncated ...]\n` +
    lines.slice(-maxLines).join("\n")
  );
}

export async function executeCommandImpl(
  command: string,
  cwd = ".",
  timeoutMs = 30000,
) {
  try {
    // 1. Security check
    if (BLOCKED_COMMANDS.some((regex) => regex.test(command))) {
      return {
        success: false,
        error: "Execution blocked: Command matches security blacklist.",
      };
    }

    // 2. Execute with timeout
    const { stdout, stderr } = await execAsync(command, {
      cwd,
      timeout: timeoutMs,
      maxBuffer: 1024 * 1024 * 5, // 5MB buffer cap
    });

    const output = stdout ? stdout : stderr;

    return {
      success: true,
      output: truncateTail(output.trim()),
    };
  } catch (err: any) {
    // Handle timeout or non-zero exit code
    const errorMessage = err.stderr || err.stdout || err.message;
    return {
      success: false,
      error: truncateTail(errorMessage.trim()),
    };
  }
}

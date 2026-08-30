import "dotenv/config";
import { generateText, isStepCount } from "ai";
import { google } from "@ai-sdk/google";
import {
  listFilesTool,
  readFileTool,
  writeFileTool,
  replaceFileContentTool,
  searchCodeTool,
  executeCommandTool,
} from "./tools/file-tools.js";

async function runAgent(goal: string) {
  console.log(`\n🤖 AGENT STARTED`);
  console.log(`🎯 Goal: "${goal}"\n`);

  const result = await generateText({
    model: google("gemini-3.5-flash-lite"),
    tools: {
      listFiles: listFilesTool,
      readFile: readFileTool,
      writeFile: writeFileTool,
      replaceFileContent: replaceFileContentTool,
      searchCode: searchCodeTool,
      executeCommand: executeCommandTool,
    },
    stopWhen: isStepCount(12),
    system: `
      You are an elite DevOps & Autonomous Software Engineer agent.
      When given a task:
      1. Inspect the codebase first using searchCode or listFiles.
      2. Read relevant files to understand context.
      3. Use 'replaceFileContent' for surgical edits on existing files (avoid rewriting whole files).
      4. Use 'executeCommand' to verify your changes (e.g. running 'npx tsc --noEmit' or tests).
      5. If a command or tool fails, read the error message, self-correct, and try again.
      6. Provide a concise summary of the actions taken.
    `,

    // system: `You are an autonomous software engineering agent .
    // Your only task is to read the code of src/04-autonomous-agent.ts file and tell how can the code get better , what are the changes to make`,
    prompt: goal,
    onToolExecutionStart({ toolCall }) {
      console.log(`  🔧 Calling Tool: ${toolCall.toolName}`, toolCall.input);
    },
    onToolExecutionEnd({ toolCall, toolExecutionMs, toolOutput }) {
      console.log(
        `  📦 Tool Finished (${toolExecutionMs}ms): ${toolCall.toolName}`,
      );
    },
    onStepEnd({ stepNumber, finishReason, usage }) {
      console.log(
        `--- [Step ${stepNumber + 1} Finished: ${finishReason} | Total Tokens: ${usage.totalTokens}] ---\n`,
      );
    },
  });

  console.log("=========================================");
  console.log("🏁 AGENT FINAL ANSWER:");
  console.log("=========================================");
  console.log(result.text);
  console.log("\n📈 TOTAL EXECUTION SUMMARY:");
  console.log(`Total Steps Taken: ${result.steps.length}`);
  console.log(`Total Tokens Consumed: ${result.usage.totalTokens}`);
}

// Run a multi-step task
const task =
  process.argv.slice(2).join(" ") ||
  "Search our project for any files importing 'ai', inspect what they do, and write a summary report into a new file called 'AI_SDK_OVERVIEW.md'.";

runAgent(task).catch(console.error);

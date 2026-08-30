import "dotenv/config";
import * as readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { generateText, isStepCount, type ModelMessage } from "ai";
import { google } from "@ai-sdk/google";
import {
  listFilesTool,
  readFileTool,
  writeFileTool,
  replaceFileContentTool,
  searchCodeTool,
  executeCommandTool,
} from "./tools/file-tools.js";
import {
  compactHistory,
  estimateTokens,
} from "./functions/context-compactor.js";
import {
  checkCircuitBreaker,
  resetCircuitBreaker,
} from "./functions/loop-detector.js";

// 1. Setup terminal input/output
const rl = readline.createInterface({ input, output });

// 2. Global conversation history (Memory)
let messages: ModelMessage[] = [];
let totalSessionTokens = 0;

async function main() {
  console.log("=========================================");
  console.log("🤖 Autonomous DevOps Agent CLI (Production Edition)");
  console.log(
    "Features: Context Compaction | Circuit Breakers | Surgical Editing",
  );
  console.log("Commands: '/exit' to quit | '/clear' to reset memory");
  console.log("=========================================\n");

  while (true) {
    const userInput = await rl.question("You > ");

    if (!userInput.trim()) continue;

    // Handle commands
    if (userInput === "/exit" || userInput === "exit") {
      console.log("\nGoodbye! 👋");
      rl.close();
      process.exit(0);
    }

    if (userInput === "/clear") {
      messages = [];
      resetCircuitBreaker();
      console.log("\n🧹 Memory and Circuit Breakers cleared!\n");
      continue;
    }

    // 1. Push user message
    messages.push({ role: "user", content: userInput });

    // 2. 🧠 DYNAMIC COMPACTION: Check and compact memory if history is too big
    const tokensBefore = estimateTokens(messages);
    messages = await compactHistory(messages, 2500); // Compact if > 2,500 tokens
    const tokensAfter = estimateTokens(messages);

    if (tokensBefore !== tokensAfter) {
      console.log(
        `📉 Memory Compacted: ${tokensBefore} tokens -> ${tokensAfter} tokens\n`,
      );
    }

    process.stdout.write("\n🤖 Thinking & Executing...\n");

    try {
      // 3. Call the Agent with full multi-step loop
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
          You are an elite Autonomous DevOps & Software Engineering CLI agent.
          When given a task:
          1. Inspect files first using searchCode or listFiles.
          2. Use readFile with line numbers before making edits.
          3. Use replaceFileContent for surgical edits (avoid rewriting whole files).
          4. Use executeCommand to run tests (e.g. npx tsx, vitest, npm test) and verify changes.
          5. If an error occurs, analyze it and try a different approach. Never repeat the exact same failing command.
        `,
        messages,
        onToolExecutionStart({ toolCall }) {
          console.log(
            `  🔧 Calling Tool: ${toolCall.toolName}`,
            toolCall.input,
          );

          // 🚨 CIRCUIT BREAKER CHECK: Catch infinite loops in real-time!
          const check = checkCircuitBreaker(toolCall.toolName, toolCall.input);
          if (check.tripped) {
            console.error(`\n🚨 CIRCUIT BREAKER TRIPPED: ${check.reason}`);
            throw new Error(`CircuitBreakerError: ${check.reason}`);
          }
        },
        onToolExecutionEnd({ toolCall, toolExecutionMs }) {
          console.log(
            `  📦 Tool Finished (${toolExecutionMs}ms): ${toolCall.toolName}`,
          );
        },
      });

      // 4. Print the agent's answer
      console.log(`\nAgent > ${result.text}\n`);

      // 5. Append assistant reply + tool turns to persistent memory
      messages.push(...result.response.messages);
      totalSessionTokens += result.usage?.totalTokens ?? 0;
      console.log(
        `[Session Tokens Consumed: ${totalSessionTokens}] | [Active History Messages: ${messages.length}]\n`,
      );
    } catch (err: any) {
      console.error(`\n❌ Error during execution: ${err.message}\n`);
    }
  }
}

main().catch(console.error);

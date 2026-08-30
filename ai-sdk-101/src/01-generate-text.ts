import "dotenv/config";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

async function main() {
  const { text, usage } = await generateText({
    model: google("gemini-3.5-flash-lite"),
    prompt:
      "explain the difference between synchronous and asynchronous functions in two sentences.",
  });

  console.log("=== Response ===");
  console.log(text);
  console.log("\n=== Token Usage ===");
  console.log("Input tokens:", usage.inputTokens);
  console.log("Output tokens:", usage.outputTokens);
  console.log("Total tokens:", usage.totalTokens);
}

main().catch(console.error);

import "dotenv/config";
import { generateText, streamText } from "ai";
import { google } from "@ai-sdk/google";

async function main() {
  const result = await streamText({
    model: google("gemini-3.5-flash-lite"),
    prompt:
      "Write a short 16-line poem about debugging TypeScript code at 2 AM.",
  });

  process.stdout.write("=== Streaming Response ===\n");

  // streamText returns an async iterable of text chunks
  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }

  // console.log("Whole result array :", await result.content);

  console.log("\n\n=== Stream Finished ===");

  // You can still access token usage after the stream completes!
  const usage = await result.usage;
  console.log(`Total tokens used: ${usage.totalTokens}`);
}

main().catch(console.error);

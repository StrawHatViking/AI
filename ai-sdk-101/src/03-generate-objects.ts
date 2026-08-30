import "dotenv/config";
import { generateObject, generateText, streamText } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod/v4";

const reviewAnalysisSchema = z.object({
  sentiment: z.enum(["positive", "negative", "neutral"]),
  confidenceScore: z.number().min(0).max(1).describe("Score from 0 to 1"),
  keyTopics: z.array(z.string()).describe("List of topics mentioned"),
  summary: z.string().describe("One sentence summary of the feedback"),
  actionItemsForTeam: z
    .array(z.string())
    .describe("Tasks the company should take"),
});

async function main() {
  const customerReview = `
        I love this mechanical keyboard! The key switches feel amazing and typing is a joy.
        However, the software to customize RGB lighting keeps crashing on Ubuntu Linux,
        and shipping took 12 days instead of the promised 3 days.
      `;
  const { object } = await generateObject({
    model: google("gemini-3.5-flash-lite"),
    schema: reviewAnalysisSchema,
    prompt: `Analyze the customer review: ${customerReview}`,
  });

  console.log("=== Extracted Structured Data ===");
  console.log("Sentiment:", object.sentiment);
  console.log("Confidence:", object.confidenceScore);
  console.log("Topics:", object.keyTopics);
  console.log("Action Items:", object.actionItemsForTeam);
  console.log("\nFull Output JSON:\n", JSON.stringify(object, null, 2));
}

main().catch(console.error);

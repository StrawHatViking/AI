import "dotenv/config";
import Groq from "groq-sdk";
import { z } from "zod/v3";
import { zodToJsonSchema } from "zod-to-json-schema";
import { tools } from "./tools.js";
import { toolImplementations } from "./toolImplementations.js";
import { countTokens } from "./tokenizer.js";

const client = new Groq();

const finalAnswerSchema = z.object({
  status: z.enum(["success", "failure"]),
  summary: z.string(),
  stepsTaken: z.array(z.string()),
  output: z
    .string()
    .optional()
    .describe(
      "The main deliverable, e.g. generated code, file content, or detailed answer — not just a summary of it.",
    ),
});

const finalAnswerJsonSchema = zodToJsonSchema(finalAnswerSchema, "finalAnswer");

// Handles the final structured-output call, with retries since this call can be flaky
async function getStructuredFinalAnswer(messages: any[], retries = 2) {
  const instructionMessages = [
    ...messages,
    {
      role: "user",
      content: `Respond with ONLY a valid JSON object, no other text, matching this exact shape:
{
  "status": "success" or "failure",
  "summary": "a short summary of what was done",
  "stepsTaken": ["array", "of", "strings"],
  "output": "the actual full content requested, e.g. code, file contents, or a complete answer — put the real deliverable here, not just a description of it"
}`,
    },
  ];

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await client.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: instructionMessages,
        response_format: { type: "json_object" }, // looser mode — always valid JSON, not schema-guaranteed
      });

      const rawContent = response.choices[0]?.message?.content;

      if (typeof rawContent === "string" && rawContent.length > 0) {
        const parsed = finalAnswerSchema.safeParse(JSON.parse(rawContent));
        if (parsed.success) {
          return parsed.data;
        }
        console.log(
          `Attempt ${attempt}: schema validation failed -`,
          parsed.error.issues,
        );
      } else {
        console.log(`Attempt ${attempt}: empty response from model.`);
      }
    } catch (err: any) {
      console.log(`Attempt ${attempt} failed:`, err.message);
    }
  }

  return null;
}

async function runAgent(input: string) {
  const messages: any[] = [{ role: "user", content: input }];
  const MAX_ITERATIONS = 10;
  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    iterations++;
    console.log(`\n--- Iteration ${iterations} ---`);
    console.log(`Tokens so far: ${countTokens(messages)}`);

    const response = await client.chat.completions.create({
      messages,
      tools,
      model: "openai/gpt-oss-120b",
    });

    const assistantMessage = response.choices[0]?.message;
    if (!assistantMessage) {
      console.log("No assistant message returned.");
      return;
    }
    messages.push(assistantMessage);

    // Model is done calling tools — move to structured final answer phase
    if (
      !assistantMessage.tool_calls ||
      assistantMessage.tool_calls.length === 0
    ) {
      messages.push({
        role: "user",
        content:
          "Now provide your final answer in the required structured format.",
      });
      const finalAnswer = await getStructuredFinalAnswer(messages);
      if (!finalAnswer) {
        console.log(
          "\nCouldn't get a structured answer. Falling back to plain text:",
        );
        console.log(assistantMessage.content ?? "(no content returned)");
        return;
      }
      console.log("\nFinal Answer:");
      console.log(finalAnswer.summary);
      if (finalAnswer.output) {
        console.log("\nOutput:\n", finalAnswer.output);
      }
      console.log("\nSteps taken:", finalAnswer.stepsTaken.join(", "));
      return finalAnswer; // ← ADD THIS — without it, execution falls through to the tool_calls check below
    }

    // Model wants to call one or more tools
    if (assistantMessage.tool_calls) {
      for (const toolCall of assistantMessage.tool_calls) {
        const name = toolCall.function.name;
        let result: string;
        try {
          const args = JSON.parse(toolCall.function.arguments);
          console.log(`Calling tool: ${name}`, args);
          const implementation = toolImplementations[name];
          result = implementation
            ? await implementation(args)
            : `Error: no tool named "${name}" exists`;
        } catch (err: any) {
          result = `Error: failed to process tool call - ${err.message}`;
        }
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: result,
        });
      }
    }
  }

  console.log("Hit max iterations without a final answer.");
}

// CLI entry point
const userInput = process.argv.slice(2).join(" ");
if (!userInput) {
  console.log('Usage: npm start "your question here"');
  process.exit(1);
}

runAgent(userInput);

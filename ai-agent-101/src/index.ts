import Groq from "groq-sdk";
import "dotenv/config";
import { tools } from "./tools.js";
import {
  finalAnswerJsonSchema,
  finalAnswerSchema,
  toolImplementations,
} from "./toolImplementation.js";
import { countTokens } from "./functions.js";

export const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});
async function runAgent(input: string) {
  const messages: any[] = [{ role: "user", content: input }];
  const MAX_ITERATIONS = 10;
  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    iterations++;
    console.log(`Iteration started: Iteration number: ${iterations}`);
    console.log(`Tokens in count so far : ${countTokens(messages)}`);

    const response = await client.chat.completions.create({
      messages,
      tools,
      model: "openai/gpt-oss-120b",
    });

    const assistantMessage = response.choices[0]?.message;
    if (!assistantMessage) {
      console.log("No assistant message returned from the model.");
      return;
    }
    messages.push(assistantMessage);

    // Model has no more tool calls — time for the structured final answer phase
    if (
      !assistantMessage.tool_calls ||
      assistantMessage.tool_calls.length === 0
    ) {
      messages.push({
        role: "user",
        content:
          "Now provide your final answer in the required structured format.",
      });

      const structuredResponse = await client.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "finalAnswer",
            schema:
              (finalAnswerJsonSchema as any).definitions?.finalAnswer ??
              finalAnswerJsonSchema,
            strict: true,
          },
        },
        // no `tools` here — can't mix with response_format
      });

      const rawContent = structuredResponse.choices[0]?.message?.content;
      if (typeof rawContent !== "string") {
        console.log("Model returned no structured final answer content.");
        return;
      }

      const parsed = finalAnswerSchema.safeParse(JSON.parse(rawContent));
      if (!parsed.success) {
        console.log("Malformed structured output:", parsed.error.issues);
        return;
      }

      console.log("Structured final answer:", parsed.data);
      return parsed.data;
    }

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
  console.log("Hit max iterations without a final answer.");
}

runAgent(
  "tell me the files listed in the current folder and also make a request to google.com and tell me what it returned",
);

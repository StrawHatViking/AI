import Groq from "groq-sdk";
import "dotenv/config";
import { tools } from "./tools.js";
import { toolImplementations } from "./toolImplementation.js";
import { readFileSync } from "node:fs";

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
    const response = await client.chat.completions.create({
      messages,
      tools,
      model: "openai/gpt-oss-120b",
    });

    const assistantMessage = response.choices[0]?.message;
    messages.push(assistantMessage);

    if (!assistantMessage?.tool_calls) {
      console.log("Final message:", assistantMessage?.content);
      return assistantMessage?.content;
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

    // loop continues until conditions satisfied
  }
  console.log("Hit max iterations without a final answer.");
}

runAgent(
  "tell me the files listed in the current folder we are in and also tell every step you did",
);

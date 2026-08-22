import { encoding_for_model } from "tiktoken";

export function countTokens(messages: any[]): number {
  const enc = encoding_for_model("gpt-4");
  let total = 0;

  for (const msg of messages) {
    let content: string;
    if (typeof msg.content === "string") {
      content = msg.content;
    } else {
      content = "";
    }
    total += enc.encode(content).length;

    if (msg.tool_calls) {
      total += enc.encode(JSON.stringify(msg.tool_calls)).length;
    }
  }

  enc.free();
  return total;
}

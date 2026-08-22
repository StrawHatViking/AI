import { encoding_for_model } from "tiktoken";

export function countTokens(messages: any[]): number {
  const enc = encoding_for_model("gpt-4");
  let total = 0;

  for (const msg of messages) {
    let content: string;

    if (typeof msg.content === "string") {
      content = msg.content;
    } else if (msg.content === null || msg.content === undefined) {
      content = ""; // nothing to count, e.g. assistant message that only requested a tool
    } else {
      content = JSON.stringify(msg.content);
    }

    total += enc.encode(content).length;

    // also count tool_calls if present, since that's real content too
    if (msg.tool_calls) {
      total += enc.encode(JSON.stringify(msg.tool_calls)).length;
    }
  }

  enc.free();
  return total;
}

export function pruneMessages(
  messages: any[],
  maxToolResultLength = 300,
): any[] {
  return messages.map((msg) => {
    if (
      msg.role === "tool" &&
      typeof msg.content === "string" &&
      msg.content.length > maxToolResultLength
    ) {
      return {
        ...msg,
        content:
          msg.content.slice(0, maxToolResultLength) +
          " ... [truncated, original was longer]",
      };
    }
    return msg;
  });
}

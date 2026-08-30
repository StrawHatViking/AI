import { generateText, type ModelMessage } from "ai";

import { google } from "@ai-sdk/google";

export function estimateTokens(messages: ModelMessage[]): number {
  const serialized = JSON.stringify(messages);
  return Math.ceil(serialized.length / 4);
}

export async function compactHistory(
  messages: ModelMessage[],
  maxTokenBudget = 4000,
): Promise<ModelMessage[]> {
  const currentTokens = estimateTokens(messages);

  // If we are well within budget, do nothing!
  if (currentTokens <= maxTokenBudget || messages.length <= 4) {
    return messages;
  }

  console.log(
    `\n️ Context limit exceeded (${currentTokens} tokens). Compacting history...`,
  );

  const systemMessage = messages[0];

  let cutIndex = messages.length - 4;
  if (messages[cutIndex]?.role === "tool") {
    cutIndex -= 1;
  }

  const oldHistory = messages.slice(1, cutIndex);
  const activeTail = messages.slice(cutIndex);

  const { text: summary } = await generateText({
    model: google("gemini-3.5-flash-lite"),
    prompt: `
          Summarize the following agent execution history in 3-4 concise bullet points.
          Include:
          - The original goal
          - Key files inspected or modified                                                                                                           
          - Key errors encountered and resolved                                                                                                       
          - Current state of the work                                                                                                                 
                                                                                                                                                      
          HISTORY:                                                                                                                                    
          ${JSON.stringify(oldHistory, null, 2)}                                                                                                      
        `,
  });

  console.log(`History compacted , Summary generated ...`);

  const finalMessages: ModelMessage[] = [];
  if (systemMessage) {
    finalMessages.push(systemMessage);
  }
  finalMessages.push({
    role: "assistant",
    content: `Progress so far : ${summary}`,
  });
  finalMessages.push(...activeTail);

  return finalMessages;
}

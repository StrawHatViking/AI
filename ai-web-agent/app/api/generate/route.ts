import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

// Define what a valid request from the frontend must look like
const requestSchema = z.object({
  prompt: z.string().min(1, "Prompt cannot be empty"),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }, // Bad Request
      );
    }

    const { text, usage } = await generateText({
      model: google("gemini-3.5-flash"),
      prompt: parsed.data.prompt,
    });

    return Response.json({
      success: true,
      answer: text,
      tokensUsed: usage.totalTokens,
      status: 200,
    });
  } catch (err: any) {
    return Response.json({
      success: false,
      status: 500,
      error: err.message || "internal server error",
    });
  }
}

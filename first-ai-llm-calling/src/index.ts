import openAi from "openai";
import "dotenv/config";

const client = new openAi({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: process.env.GROQ_API_URL,
});
console.log(process.env.GROQ_API_KEY);

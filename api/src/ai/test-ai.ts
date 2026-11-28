import "dotenv/config";
import { generateAI } from "./ai.service.js";

async function testAI() {
  try {
    const response = await generateAI({
      systemInstruction: "You are a senior software engineer.",
      prompt: "Explain Node.js in exactly 3 short bullet points.",
      temperature: 0.2,
    });

    console.log("\n🤖 Gemini Response:\n");
    console.log(response);
  } catch (error) {
    console.error("AI test failed:", error);
  }
}

testAI();
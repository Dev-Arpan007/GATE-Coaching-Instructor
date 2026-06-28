import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";
import 'dotenv/config';
const ai = new GoogleGenAI({apiKey : process.env.API_KEY});

const History = [];
async function main() {
    const userPrompt = await readlineSync.question("What's Your Doubt: ");
    History.push(
        {
        type: "user_input",
        content: [{ type: "text", text: userPrompt }]
        }
    );
  const interaction = await ai.interactions.create({
    model: "gemini-2.5-flash",
    input: History,
    system_instruction: `You are a GATE faculty and you have to give me solutions for my doubt's related to GATE exam. Assume that I am very noob and I am learning things for the first time. I am also doubtful about my placement preparation in 4th year. I may ask some advices or questions regarding that field as well. If I ask you any question which is not related to both these fields or anythig not related to career then reply rudely.
    
    All answers should be within 3 lines.`,
  });
  console.log(interaction.output_text);
  History.push(
        {
        type: "model_output",
        content: [{ type: "text", text: interaction.output_text }]
        }
    );
}
while(true){
     await main();
}
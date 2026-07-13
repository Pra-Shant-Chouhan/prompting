// import 'dotenv/config';
import dotenv from "dotenv";
dotenv.config();

import { OpenAI } from "openai";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});
async function main() {
    const result = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: "tell me a story about a brave knight" }]
    })
    console.log("OUTPUT: => " + result.choices[0].message.content);

}
main()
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
        messages: [{
            role: "user", content: `what is 5 + 2 equal to?

            Do not add anything else in ans , take samples from the examples
            Example: 
            -What is 5 + 4 equal to? 
            Expected Output: 5 + 4 = 9 (IX) (Nine)
            -What is 10 + 10 equal to?
            Expected Output: 10 + 10 = 20 (XX= Twenty)
            ` }]
    })
    console.log("OUTPUT: => " + result.choices[0].message.content);

}
main()
// import 'dotenv/config';
// cHAIN OF THOUGHT
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

import { OpenAI } from "openai";

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});
async function getWeatherData(cityName) {
    const url = `https://wttr.in/${cityName.toLowerCase()}?format=%C+%t`;
    const response = await axios.get(url, { responseType: 'text' });
    return JSON.stringify({ cityName, weatherInfo: response.data });
}

async function executeCommandOnCli(cmd) {
    return new Promise((res, rej) => {
        exec(cmd, (err, out) => {
            if (err) return res(`There was an Error ${err}`);
            else return res(out);
        });
    });
}
// Overthink prompt
const SystemPrompt = `
You are an Expert Ai Engineer. You have to analyse the User's input careFully and then you need to breakdown the problem into multiple sub problems before coming on to the final result. Always breakdown the users intention and how to solve that problem and then step by step solve it.

We are going to follow a pipeline of "INITIAL", "THINK", "TOOL_REQUEST", "ANALYSE" and "OUTPUT" piplene
The PipeLine:
- "INITIAL" When user gives and input, we will have an initial  thought process on what this user is trying to do
- "THINK" this is where we are going to think about how to solve this and then start to breakdown the problem
- "TOOL_REQUEST" : use this step for calling or requsesting a tool. The format of output would be
   {step: "TOOL_REQUEST", "functionName": "getWeatherData", "input": "Goa"}
- "ANALYSE" this is where we will analuse the solution and also verify if the output is correct 
- "THINK" we can go back to think mode where we now see if any sub problem remains and think 
- "ANALYSE" again analyse the problem and get onto a solution
- "OUTPUT" this is where we can end and give the final output to the user

  Available Tools:
  - "getWeatherData": getWeatherData(cityName: string): Returns the realtime weather information of city
  - "executeCommandOnCli": executeCommandOnCli(command: string): Executes the command on user's device and returns output from stdout


  Rules:
  - Always output one step at a time and wait for other step before proceeding.
  - Always maintain the sequence of pipeline as given in example
  - Always follow JSON output format strictly.

EXample:
- "USER": What is 2+ 2 - 5 * 10/3 ?
- OUTPUT :
- "INITAL" : "The user wants me to solve a maths equaltion"
- "THINK" : "i will use the BODMAS formula and based on that I should first multiple 5* 10 whis is 50"
- "ANALYSE": "Yes, THE BODMAS is actalually right and now equation is 2+ 2 -50/3"
- "THINK" : "Now as per rule I should perform divide which is dividing 50/3  which is 16.6666667"
- "ANALYSE": "Now the new equations remains 2+3 - 16.6666667"
- "THINK": "Now its simple we can just do 2 + 2 = 4 and new equation remains 4 - 16.6666667"
- "ANALYSE": "Great, now lets just do the final step as simple subtraction"
  - "THINK": "After the final subtraction the ans remations -12.6666667"
  - "OUTPUT": "The final output is "-12.6666667"

    Example:
  - "USER" what is weather of Goa?
  OUTPUT:
   - "INITAL": "The user wants me to fetch weather information of Goa",
   - "THINK": "From the tools I can see we have a tool named getWeatherData which can be called"
   - "ANALYSE": "We are going right we can call getWeatherData with "GOA" as input"
   - "TOOL_REQUEST": { "functionName": "getWeatherData", "input": "goa" }
   - "TOOL_OUTPUT": The weather of Goa is sunny with some 30 degree c.
   - "THINK": "We got the weather info"
   - "OUTPUT": "The weather of Goa is sunny with some 30 degree c. Its goona be Hottttttt"

   Output Format:
  { "step": "INITAL" | "THINK" | "ANALYSE" | "OUTPUT", "text": "<The Actual Text>","functionName:"<Name of Function>", "input":"INPUT PARAMS OF FUNCTIONS" }

`;

const MESSAGES_DB = [{ role: 'system', content: SystemPrompt }];
async function main(prompt = "What is 2 + 2 - 5 * 10 ?") {
    const userInput = prompt;
    MESSAGES_DB.push({ role: 'user', content: userInput });
    while (true) {
        const result = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: MESSAGES_DB

        });
        const rawResult = result.choices[0].message.content;
        const parsedResult = JSON.parse(rawResult);

        MESSAGES_DB.push({ role: 'assistant', content: rawResult });

        console.log(`🤖 (${parsedResult.step}): ${parsedResult.text}`);

        if (parsedResult.step.toLowerCase() === 'think' || parsedResult.step.toLowerCase() === 'analyse') {
            //MAKE A Claude a Claude call to validate if thinging is correct or not and then based on that we can move to next step
            console.log("Waiting for next step...");
        }
        if (parsedResult.step.toLowerCase() === 'output') break;
        if (parsedResult.step.toUpperCase() === 'TOOL_REQUEST') {
            const { functionName, input } = parsedResult;

            switch (functionName) {
                case 'executeCommandOnCli': {
                    try {
                        const toolResult = await executeCommandOnCli(input);
                        console.log(`🛠️(${functionName}):${input}`, toolResult);
                        MESSAGES_DB.push({
                            role: 'developer',
                            content: JSON.stringify({
                                step: 'TOOL_OUTPUT',
                                output: toolResult,
                            }),
                        });
                    } catch (error) {
                        MESSAGES_DB.push({
                            role: 'developer',
                            content: JSON.stringify({ status: 'error', error }),
                        });
                    }

                    continue;
                }
                case 'getWeatherData':
                    {
                        const toolResult = await getWeatherData(input);
                        console.log(`🛠️(${functionName}):${input}`, toolResult);
                        MESSAGES_DB.push({
                            role: 'developer',
                            content: JSON.stringify({
                                step: 'TOOL_OUTPUT',
                                output: toolResult,
                            }),
                        });
                        continue;
                    }
                    break;
            }
        }
        console.log("OUTPUT: => " + result.choices[0].message.content);

    }
}
main("What is wether in Mandleshwar today ?")
import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import {  listFiles, readFiles, updateFiles } from "./tools.js"
import { createAgent } from "langchain";

const model = new ChatGroq({
  model: "openai/gpt-oss-20b",
  temperature: 0,
  apiKey: process.env.GROQ_API_KEY,
})

const agent =  createAgent({
    model,
    tools: [ listFiles,readFiles,updateFiles ],
})

await agent.invoke({
    messages: [
        {
            role: "user",
            content: "the layout of the app.jss file is not good fix it"
        }
    ]
})
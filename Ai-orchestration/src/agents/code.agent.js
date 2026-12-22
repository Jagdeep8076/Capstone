import "dotenv/config";
import { ChatGroq } from "@langchain/groq";
import { listFiles, readFiles, updateFiles } from "./tools.js";
import { createAgent } from "langchain";


const model = new ChatGroq({
    model: "openai/gpt-oss-20b",
    temperature: 0,
    apiKey: process.env.GROQ_API_KEY,
})


// Call listFiles only once, outside the agent
const projectFiles = await listFiles.invoke({});


const agent = createAgent({
    model,
    tools: [readFiles, updateFiles],
})


const response = await agent.invoke(
    {
        messages: [
            {
                role: "user",
                content: `Fix the layout of src/App.js.

Available project files:
${projectFiles}

Follow these steps:
1. Read src/App.js and only the related files required for its layout.
2. Analyze the existing code.
3. Update the necessary files using update_files.
4. Do not read the same file repeatedly.
5. Finish after updating the files.

Do not call any file listing tool.`
            }
        ]
    },
    {
        recursionLimit: 12
    }
)

console.log(response.messages.at(-1).content);
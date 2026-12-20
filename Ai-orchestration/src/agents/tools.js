import axios from "axios"
import {  tool } from "langchain"
import * as z from "zod"


export const listFiles = tool(
    async({ }) =>{
        const response = await axios.get("http://01a28d5a-f84f-76b0-b249-8c59e8b59dc9.agent.localhost/list-files")

        return JSON.stringify(response.data.files);
    },
    {
        name: "list-files",
        description: "List all the files in the project directory. This is useful for understanding what files are available to work with.",
        inputSchema: z.object({})

    }
 )
 export const readFiles = tool(
    async ({ file: [] }) => {
     const response = await axios.get("http://01a28d5a-f84f-76b0-b249-8c59e8b59dc9.agent.localhost/read-files?files=" + files.join(","))


     return JSON.stringify(response.data)
    },
    {
        name: "readFiles",
        description: "Read the contents of specified files. This is useful for understanding the content of files that are relevant to the task at hand.",
        inputSchema: z.object({
            files: z.array(z.string()).describe("The list of files absoluate  paths to read. These should be files taht were listed using the list_files tool or created later.")
        })
    }
 )
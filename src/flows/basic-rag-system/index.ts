import { createLLMAgent } from "../../agent/index.js";
import retrieveDocuments from "./retrieval-pipeline/index.js";

async function main() {
  try {
    // simulate user query
    const userQuery = "";

    // RAG knowledge base
    const docs = await retrieveDocuments(userQuery);

    // extract pageContent
    const context = docs.map((doc, index) => doc.pageContent);

    // agent
    const agent = createLLMAgent([], undefined, {
      systemPrompt: `
            You are an intelligent assistant

            Where you have access to vector database knowledge. 
            You should only answer from the knowledge base that you have access to.

            If you don't find any relevant information.
            Please inform the user that you don't know about the query asked.
        `,
    });

    // agent invoke
    const response = await agent.invoke({
      messages: [
        {
          role: "user",
          content: "",
        },
      ],
    });

    const lastMessage = response?.messages.at(-1);

    console.log("--- Agent Reponse: --- \n");
    console.log(lastMessage);
  } catch (error) {}
}

main().catch(console.error);

import { createLLMAgent } from "../../agent/index.js";
import retrieveDocuments from "./retrieval-pipeline/index.js";

async function main() {
  try {
    // Simulate user query
    const query = "How much did Microsoft pay to acquire GitHub?";

    // Retrieve relevant documents
    const docs = await retrieveDocuments(query);

    // Extract pageContent
    const context = docs.map((doc) => doc.pageContent).join("\n\n");

    // Create agent
    const agent = createLLMAgent([], undefined, {
      systemPrompt: `
        You are an intelligent assistant.

        You have access to the following knowledge base context:

        <context>
        ${context}
        </context>

        Instructions:
        - Answer the user's question using only the provided context.
        - Do not use external knowledge or make assumptions.
        - If the answer is not available in the context, inform the user that you don't know.
      `,
    });

    // Invoke agent
    const response = await agent.invoke({
      messages: [
        {
          role: "user",
          content: query,
        },
      ],
    });

    const lastMessage = response.messages.at(-1);

    console.log("--- Agent Response ---\n");
    console.log(lastMessage?.content);
  } catch (error) {
    console.error("RAG execution failed:", error);
  }
}

main().catch(console.error);

import {
  StateGraph,
  StateSchema,
  MessagesValue,
  MemorySaver,
  START,
  END,
} from "@langchain/langgraph";

import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";

import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod/v4";

import { createLLMAgent } from "../../agent/index.js";
import retrieveDocuments from "../basic-rag-system/retrieval-pipeline/index.js";

// 1. Initialize LLM for query reformulation
const reformulationModel = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite",
  temperature: 0,
});

// 2. Define graph state
const RAGState = new StateSchema({
  messages: MessagesValue,
  originalQuery: z.string().default(""),
  searchQuery: z.string().default(""),
  context: z.string().default(""),
});

// Helper to extract text from message content
function getMessageText(content: unknown): string {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((item) => {
        if (
          typeof item === "object" &&
          item !== null &&
          "text" in item &&
          typeof item.text === "string"
        ) {
          return item.text;
        }

        return "";
      })
      .join("");
  }

  return "";
}

// 3. Node: Query reformulation
const reformulateQuery = async (state: typeof RAGState.State) => {
  const lastMessage = state.messages.at(-1);

  const originalQuery = getMessageText(lastMessage?.content);

  // Get previous conversation history
  const chatHistory = state.messages.slice(0, -1);

  // First question doesn't need reformulation
  if (chatHistory.length === 0) {
    console.log("First question. Skipping reformulation.");

    return {
      originalQuery,
      searchQuery: originalQuery,
    };
  }

  // Rewrite follow-up question using chat history
  const result = await reformulationModel.invoke([
    new SystemMessage(`
      You are a query reformulation assistant.

      Given the conversation history and the latest user question,
      rewrite the latest question into a standalone question
      that can be searched in a vector database.

      Instructions:
      - Resolve references using conversation history.
      - Replace unclear pronouns with actual entity names.
      - Preserve the original meaning.
      - Do not answer the question.
      - Return only the rewritten question.
    `),
    ...chatHistory,
    new HumanMessage(`New question: ${originalQuery}`),
  ]);

  const searchQuery = getMessageText(result.content).trim() || originalQuery;

  console.log("\nOriginal query:", originalQuery);
  console.log("Reformulated query:", searchQuery);

  return {
    originalQuery,
    searchQuery,
  };
};

// 4. Node: Document retrieval
const retrieveContext = async (state: typeof RAGState.State) => {
  const docs = await retrieveDocuments(state.searchQuery);

  const context = docs.map((doc) => doc.pageContent).join("\n\n");

  console.log("\nRetrieved documents:", docs.length);

  return {
    context,
  };
};

// 5. Node: Answer generation
const generateAnswer = async (state: typeof RAGState.State) => {
  const agent = createLLMAgent([], undefined, {
    systemPrompt: `
      You are an intelligent assistant.

      You have access to the following knowledge base context:

      <context>
      ${state.context}
      </context>

      Instructions:
      - Answer the user's original question using only the provided context.
      - Consider previous conversation messages when interpreting the question.
      - Do not use external knowledge or make assumptions.
      - If the answer is unavailable in the context, say you don't know.
    `,
  });

  // Convert LangChain messages to your agent's message format
  const messages = state.messages.map((message) => ({
    role:
      message.getType() === "human"
        ? ("user" as const)
        : ("assistant" as const),
    content: getMessageText(message.content),
  }));

  const response = await agent.invoke({
    messages,
  });

  const lastMessage = response.messages.at(-1);

  const answer = getMessageText(lastMessage?.content);

  console.log("\n--- Agent Response ---\n");
  console.log(answer);

  // Append AI response to graph conversation state
  return {
    messages: [new AIMessage(answer)],
  };
};

// 6. Create MemorySaver
const checkpointer = new MemorySaver();

// 7. Build LangGraph workflow
const workflow = new StateGraph(RAGState)
  .addNode("reformulate_query", reformulateQuery)
  .addNode("retrieve_context", retrieveContext)
  .addNode("generate_answer", generateAnswer)
  .addEdge(START, "reformulate_query")
  .addEdge("reformulate_query", "retrieve_context")
  .addEdge("retrieve_context", "generate_answer")
  .addEdge("generate_answer", END);

// 8. Compile graph with memory
const ragGraph = workflow.compile({
  checkpointer,
});

// 9. Ask question using conversation thread
async function askQuestion(query: string, threadId: string) {
  const config = {
    configurable: {
      thread_id: threadId,
    },
  };

  const response = await ragGraph.invoke(
    {
      messages: [new HumanMessage(query)],
    },
    config,
  );

  return response.messages.at(-1)?.content;
}

// 10. Run conversational RAG
async function main() {
  try {
    const threadId = "microsoft-conversation-101";

    await askQuestion(
      "How much did Microsoft pay to acquire GitHub?",
      threadId,
    );

    await askQuestion("When did this acquisition happen?", threadId);

    await askQuestion("Why did Microsoft acquire it?", threadId);
  } catch (error) {
    console.error("RAG execution failed:", error);
  }
}

main().catch(console.error);

import { END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";

import GraphState from "./graphState.js";
import rewriteQuery from "./nodes/rewriteQuery.js";
import retrieveContext from "./nodes/retrieveContext.js";
import generateAnswer from "./nodes/generateAnswer.js";

// Workflow
const workflow = new StateGraph(GraphState)
  .addNode("rewrite_query", rewriteQuery)
  .addNode("retrieve_context", retrieveContext)
  .addNode("generate_answer", generateAnswer)
  .addEdge(START, "rewrite_query")
  .addEdge("rewrite_query", "retrieve_context")
  .addEdge("retrieve_context", "generate_answer")
  .addEdge("generate_answer", END);

const checkpointer = new MemorySaver();

const app = workflow.compile({ checkpointer });

// Chat
const chat = async (query: string) => {
  const config = {
    configurable: {
      thread_id: "conversation-001",
    },
  };

  const response = await app.invoke(
    {
      messages: [new HumanMessage(query)],
      query,
      standaloneQuery: "",
      context: "",
    },
    config,
  );

  console.log("\nOriginal query:", query);
  console.log("Standalone query:", response.standaloneQuery);

  const lastMessage = response.messages.at(-1);

  console.log(
    "Answer:",
    typeof lastMessage?.content === "string"
      ? lastMessage.content
      : lastMessage?.content,
  );
};

// Main
async function main() {
  await chat("How much did Microsoft pay to acquire GitHub?");
  await chat("When did this happen?");
  await chat("Who was the CEO of the company?");
}

main().catch(console.error);

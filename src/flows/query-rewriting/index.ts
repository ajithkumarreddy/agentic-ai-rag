import { END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import { HumanMessage } from "langchain";
import GraphState from "./graphState.js";
import rewriteQuery from "./nodes/rewriteQuery.js";
import retrieveContext from "./nodes/retrieveContext.js";

// workflow
const workflow = new StateGraph(GraphState)
  .addNode("rewrite_query", rewriteQuery)
  .addNode("retrieve_context", retrieveContext)
  .addEdge(START, "rewrite_query")
  .addEdge("rewrite_query", "retrieve_context")
  .addEdge("retrieve_context", END);

const checkpointer = new MemorySaver();

const app = workflow.compile({
  checkpointer,
});

// chat
const chat = async (query: string) => {
  const config = {
    configurable: {
      thread_id: "conversation-001",
    },
  };

  try {
    const response = await app.invoke(
      {
        messages: [new HumanMessage(query)],
        query,
        standaloneQuery: "",
      },
      config,
    );

    console.log(`\n Original query: ${query}`);

    console.log(`\n Standalone query: ${response.standaloneQuery}`);

    return response.standaloneQuery;
  } catch (error) {
    throw error;
  }
};

// main function
async function main() {
  await chat("How much did Microsoft pay to acquire Github?");

  await chat("When did this happen?");

  await chat("Who was the CEO of the company?");
}

main().catch(console.error);

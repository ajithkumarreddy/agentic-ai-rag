import { HumanMessage } from "langchain";
import type GraphState from "../graphState.js";
import queryRewriteAgent from "../agents/queryRewriteAgent.js";

// async node
const rewriteQuery = async (state: typeof GraphState.State) => {
  const { query, messages } = state;

  const previousMessages = messages.slice(0, -1);

  const response = await queryRewriteAgent.invoke({
    messages: [
      ...previousMessages,
      new HumanMessage(`
          Rewrite the following question into a standalone
          search query using the conversation history.

          Latest user question:
          ${query}
        `),
    ],
  });

  const lastMessage = response?.messages.at(-1);

  const standaloneQuery =
    typeof lastMessage?.content === "string" ? lastMessage.content.trim() : "";

  return {
    standaloneQuery: standaloneQuery || query,
  };
};

export default rewriteQuery;

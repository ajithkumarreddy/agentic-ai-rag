import { HumanMessage } from "@langchain/core/messages";
import queryAnswerAgent from "../agents/queryAnswerAgent.js";
import type GraphState from "../graphState.js";

const generateAnswer = async (state: typeof GraphState.State) => {
  const { query, context, messages } = state;

  const response = await queryAnswerAgent.invoke({
    messages: [
      ...messages.slice(0, -1),
      new HumanMessage(`
        Answer the following question using the provided context.

        Context:
        ${context}

        Question:
        ${query}
      `),
    ],
  });

  const answerMessage = response.messages.at(-1);

  if (!answerMessage) {
    throw new Error("Answer agent did not return a message.");
  }

  return {
    messages: [answerMessage],
  };
};

export default generateAnswer;

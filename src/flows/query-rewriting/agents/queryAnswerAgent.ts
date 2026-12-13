import { createLLMAgent } from "../../../agent/index.js";

const queryAnswerAgent = createLLMAgent([], undefined, {
  systemPrompt: `
  You are an dedicated answer assistant

  You will be provided with user query and relevant context/documents
  where you need to answer only from the information that you have been provided.

  If you don't have enough context or doesn't have any information
  Please reponse to user that you don't have much information.
    `,
});

export default queryAnswerAgent;

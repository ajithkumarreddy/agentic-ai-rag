import { createLLMAgent } from "../../../agent/index.js";

const queryRewriteAgent = createLLMAgent([], undefined, {
  systemPrompt: `
    You are an expert query rewriting assistant

    Your task is to rewrite the latest user question
    into a standalone search query using conversation history.

    Instructions:
        - Understand the previous conversation.
        - Resolve pronouns and references.
        - Preserve the original question's intent.
        - Do not answer the question.
        - If the question is already standalone, return it unchanged.
        - Return only the rewritten query.
    `,
});

export default queryRewriteAgent;

import {
  END,
  MemorySaver,
  START,
  StateGraph,
  StateSchema,
} from "@langchain/langgraph";

import z from "zod";
import { model } from "../../agent/index.js";
import retrieveDocuments from "../basic-rag-system/retrieval-pipeline/index.js";

// graph state
const GraphState = new StateSchema({
  query: z.string(),
  queries: z.array(z.string()).default([]),
  retrievedDocs: z
    .array(
      z.object({
        query: z.string(),
        docs: z.array(
          z.object({
            pageContent: z.string(),
            metadata: z.record(z.string(), z.unknown()),
            id: z.string().optional(),
          }),
        ),
      }),
    )
    .default([]),
});

// structured output schema
const queryVariations = z.object({
  queries: z.array(z.string()).length(3),
});

// nodes
const multiQueryGeneration = async (state: typeof GraphState.State) => {
  const modelWithStructuredOutput = model.withStructuredOutput(queryVariations);

  const prompt = `
    Generate exactly 3 different variations of
    the following question.

    The variations should:
    1. Preserve the original intent.
    2. Approach the question from different angles.
    3. Use different wording to improve retrieval.
    4. Avoid repeating the original query.

    Original query: ${state.query}

    Return exactly 3 alternative queries.
  `;

  const response = await modelWithStructuredOutput.invoke(prompt);

  return {
    queries: response.queries,
  };
};

const documentsRetrieval = async (state: typeof GraphState.State) => {
  const { queries } = state;

  const retrievedDocs = await Promise.all(
    queries.map(async (query) => {
      const docs = await retrieveDocuments(query);

      return {
        query,
        docs: docs.map((doc) => ({
          pageContent: doc.pageContent,
          metadata: doc.metadata,
          ...(doc.id ? { id: doc.id } : {}),
        })),
      };
    }),
  );

  return {
    retrievedDocs,
  };
};

// graph
const workflow = new StateGraph(GraphState)
  .addNode("multi_query_generation", multiQueryGeneration)
  .addNode("retrieve_documents", documentsRetrieval)
  .addEdge(START, "multi_query_generation")
  .addEdge("multi_query_generation", "retrieve_documents")
  .addEdge("retrieve_documents", END);

// checkpointer
const checkpointer = new MemorySaver();

// app
const app = await workflow.compile({
  checkpointer,
});

const response = await app.invoke(
  {
    query: "How does Tesla make money?",
  },
  {
    configurable: {
      thread_id: "multi-query-001",
    },
  },
);

// Generated queries
console.log("\nGenerated Queries:");

response.queries.forEach((query, index) => {
  console.log(`${index + 1}. ${query}`);
});

// Retrieved documents
console.log("\nRetrieved Documents:");

response.retrievedDocs.forEach((result, index) => {
  console.log(`\nQuery ${index + 1}: ${result.query}`);

  result.docs.forEach((doc, docIndex) => {
    console.log(`Document ${docIndex + 1}:`);
    console.log(doc.pageContent.slice(0, 150));
  });
});

console.log("\nMulti-Query Retrieval Completed!");

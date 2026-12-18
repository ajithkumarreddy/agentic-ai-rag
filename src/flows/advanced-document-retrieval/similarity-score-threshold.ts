import "dotenv/config";
import { ChromaClient } from "chromadb";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

/**
 * METHOD 2: Similarity with Score Threshold
 * Only returns documents above a certain similarity score
 */

async function main() {
  // chroma db client
  const chromaClient = new ChromaClient();

  // embedding model
  const embeddingModel = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_QUERY,
  });

  // collections
  const collections = await chromaClient.getCollection({
    name: "company_documents",
  });

  // query
  const query = "How much did Microsoft pay to acquire GitHub?";

  // query embeddings
  const queryEmbedding = await embeddingModel.embedQuery(query);

  const results = await collections.query({
    queryEmbeddings: [queryEmbedding],
    nResults: 3,
    include: ["documents", "embeddings", "distances", "metadatas"],
  });

  const docs = results?.documents[0] || [];
  const distances = results?.distances[0] || [];

  const scoreThreshold = 0.3;
  const filtered = docs
    .map((content, index) => {
      return {
        content,
        similarity: 1 - (distances[index] ?? 1),
      };
    })
    .filter((item) => item.similarity >= scoreThreshold);

  console.log(
    `Retrieved ${filtered.length} documents (threshold: ${scoreThreshold}):\n`,
  );
  filtered.forEach((item, i) => {
    console.log(
      `Document ${i + 1} (similarity: ${item.similarity.toFixed(3)}):`,
    );
    console.log(`${item.content}\n`);
  });
}

main().catch(console.error);

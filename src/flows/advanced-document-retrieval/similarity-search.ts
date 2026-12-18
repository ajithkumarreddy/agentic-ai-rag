import "dotenv/config";
import { ChromaClient } from "chromadb";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";

/**
 * METHOD 1: Basic Similarity Search
 * Returns the top k most similar documents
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
    include: ["documents", "embeddings", "metadatas"],
  });

  const docs = results.documents[0] ?? [];
  const distances = results.distances?.[0] ?? [];

  docs.forEach((content, i) => {
    const distance = distances[i] ?? 1;
    const cosineSimilarity = distance !== undefined ? 1 - distance : undefined;
    console.log(
      `\nDoc ${i + 1} (distance: ${distance?.toFixed(4)}, similarity: ${cosineSimilarity?.toFixed(4)}):`,
    );
    console.log(content);
  });
}

main().catch(console.error);

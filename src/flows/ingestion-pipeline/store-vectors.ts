import { ChromaClient } from "chromadb";
import type { Document } from "@langchain/core/documents";

const storeVectors = async (
  chunks: Document[],
  embeddings: number[][],
  collectionName: string = "company_documents",
) => {
  if (chunks.length !== embeddings.length) {
    throw new Error("Chunks and embeddings count must match.");
  }

  const chromaClient = new ChromaClient({
    host: "localhost",
    port: 8000,
    ssl: false,
  });

  await chromaClient.heartbeat();

  const collection = await chromaClient.getOrCreateCollection({
    name: collectionName,
    embeddingFunction: null,
    metadata: {
      "hnsw:space": "cosine",
    },
  });

  // Extract data
  const ids = chunks.map((chunk) => {
    if (!chunk.id) {
      throw new Error("Chunk ID is missing.");
    }

    return chunk.id;
  });

  const documents = chunks.map((chunk) => chunk.pageContent);
  const metadatas = chunks.map((chunk) => chunk.metadata);

  // Store in ChromaDB
  await collection.upsert({
    ids,
    documents,
    metadatas,
    embeddings,
  });

  console.log(`Successfully stored ${chunks.length} vectors.`);
};

export default storeVectors;

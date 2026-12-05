import type { Document } from "@langchain/core/documents";
import { ChromaClient } from "chromadb";

type ChromaMetadata = Record<string, string | number | boolean>;

const sanitizeMetadata = (
  metadata: Record<string, unknown> = {},
): ChromaMetadata => {
  const cleaned: ChromaMetadata = {};

  for (const [key, value] of Object.entries(metadata)) {
    if (value === null || value === undefined) {
      continue;
    }

    if (typeof value === "string" || typeof value === "boolean") {
      cleaned[key] = value;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      cleaned[key] = value;
    } else {
      const serialized = JSON.stringify(value);
      cleaned[key] = serialized ?? String(value);
    }
  }

  return cleaned;
};

const storeVectors = async (
  chunks: Document[],
  embeddings: number[][],
  collectionName: string = "company_documents",
) => {
  if (!Array.isArray(chunks) || chunks.length === 0) {
    throw new Error("chunks must be a non-empty array of Document objects.");
  }

  if (!Array.isArray(embeddings) || embeddings.length !== chunks.length) {
    throw new Error("Chunks and embeddings count must match.");
  }

  // sanitize chunks
  const sanitizedChunks = chunks.map((chunk) => ({
    ...chunk,
    metadata: sanitizeMetadata(chunk.metadata ?? {}),
  }));

  // extract data
  const ids = sanitizedChunks.map((chunk, index) =>
    chunk.id ? String(chunk.id) : `chunk_${index}`,
  );
  const documents = sanitizedChunks.map((chunk) => chunk.pageContent);
  const metadatas = sanitizedChunks.map((chunk) => chunk.metadata);

  // connect chroma db
  console.log("Connecting to ChromaDB...");

  const chromaClient = new ChromaClient();
  const collection = await chromaClient.getOrCreateCollection({
    name: collectionName,
    metadata: {
      "hnsw:space": "cosine",
    },
  });

  // store vectors in chroma db
  console.log("Storing vectors in ChromaDB...");
  await collection.upsert({
    ids,
    embeddings,
    documents,
    metadatas,
  });

  console.log(`Successfully stored ${chunks.length} chunks.`);

  return collection;
};

export default storeVectors;

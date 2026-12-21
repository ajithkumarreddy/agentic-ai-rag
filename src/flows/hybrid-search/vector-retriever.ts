import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { ChromaClient } from "chromadb";
import { Document } from "@langchain/core/documents";
import { TaskType } from "@google/generative-ai";
import { documents } from "./documents.js";

// Collection name
const COLLECTION_NAME = "hybrid_search_documents";

// ChromaDB client
const chromaClient = new ChromaClient();

// Document embedding model
const documentEmbeddingModel = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001",
  taskType: TaskType.RETRIEVAL_DOCUMENT,
});

// Query embedding model
const queryEmbeddingModel = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001",
  taskType: TaskType.RETRIEVAL_QUERY,
});

// Collection
let collection: Awaited<
  ReturnType<ChromaClient["getOrCreateCollection"]>
> | null = null;

// Initialize vector retriever
const initializeVectorRetriever = async () => {
  const vectorCollection = await chromaClient.getOrCreateCollection({
    name: COLLECTION_NAME,
    metadata: {
      "hnsw:space": "cosine",
    },
  });

  // Generate document embeddings
  const embeddings = await documentEmbeddingModel.embedDocuments(
    documents.map((doc) => doc.pageContent),
  );

  // Validate embeddings
  if (
    embeddings.length !== documents.length ||
    embeddings.some((embedding) => embedding.length === 0)
  ) {
    throw new Error("Invalid document embeddings");
  }

  // Store documents and embeddings
  await vectorCollection.upsert({
    ids: documents.map((doc) => String(doc.metadata.id)),
    embeddings,
    documents: documents.map((doc) => doc.pageContent),
    metadatas: documents.map((doc) => doc.metadata),
  });

  // Assign collection after successful indexing
  collection = vectorCollection;

  console.log("Vector retriever initialized successfully");
};

// Retrieve vector documents
const retrieveVectorDocuments = async (
  query: string,
  k: number = 3,
): Promise<Document[]> => {
  if (!collection) {
    throw new Error(
      "Vector retriever not initialized. Call initializeVectorRetriever() first.",
    );
  }

  // Generate query embedding
  const queryEmbedding = await queryEmbeddingModel.embedQuery(query);

  // Search ChromaDB
  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: k,
    include: ["documents", "metadatas", "distances"],
  });

  // Extract results
  const resultDocuments = results.documents[0] ?? [];
  const resultMetadata = results.metadatas[0] ?? [];

  // Convert into LangChain Documents
  const retrievedDocuments: Document[] = [];

  resultDocuments.forEach((content, index) => {
    if (content === null) return;

    retrievedDocuments.push(
      new Document({
        pageContent: content,
        metadata: resultMetadata[index] ?? {},
      }),
    );
  });

  return retrievedDocuments;
};

export { initializeVectorRetriever, retrieveVectorDocuments };

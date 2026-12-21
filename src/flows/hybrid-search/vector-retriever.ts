import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { ChromaClient } from "chromadb";
import { documents } from "./documents.js";
import { TaskType } from "@google/generative-ai";
import { Document } from "langchain";

// collection name
const COLLECTION_NAME = "hybrid_search_documents";

// collection
let collection: Awaited<
  ReturnType<ChromaClient["getOrCreateCollection"]>
> | null = null;

const initializeVectorRetriever = async () => {
  // documents embedding model
  const documentEmbeddingModel = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_DOCUMENT,
  });

  // chroma client
  const chromaClient = new ChromaClient();

  // create collection
  collection = await chromaClient.getOrCreateCollection({
    name: COLLECTION_NAME,
    metadata: {
      "hnsw:space": "cosine",
    },
  });

  // embed documents
  const embeddings = await documentEmbeddingModel.embedDocuments(
    documents.map((doc) => doc.pageContent),
  );

  // store embeddings in vector db
  await collection.upsert({
    ids: documents.map((doc) => String(doc.metadata.id)),
    embeddings,
    documents: documents.map((doc) => doc.pageContent),
    metadatas: documents.map((doc) => doc.metadata),
  });

  console.log("Vector retriever initialized successfully");
};

const retrieveVectorDocuments = async (query: string) => {
  // query embedding model
  const queryEmbeddingModel = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_QUERY,
  });

  // query embeddings
  const queryEmbedding = await queryEmbeddingModel.embedQuery(query);

  const results = await collection?.query({
    queryEmbeddings: [queryEmbedding],
    nResults: 3,
    include: ["documents", "metadatas", "distances"],
  });

  const retrievedDocuments: Document[] = [];

  const resultDocuments = results?.documents[0] ?? [];
  const resultMetadata = results?.metadatas[0] ?? [];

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

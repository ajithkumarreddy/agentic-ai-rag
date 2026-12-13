import "dotenv/config";

import { ChromaClient } from "chromadb";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { TaskType } from "@google/generative-ai";
import { Document } from "@langchain/core/documents";

// Initialize embedding model
const embeddingModel = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embedding-001",
  taskType: TaskType.RETRIEVAL_QUERY,
});

// Connect to ChromaDB
const chromaClient = new ChromaClient();

const retrieveDocuments = async (query: string): Promise<Document[]> => {
  // Get existing collection
  const collection = await chromaClient.getCollection({
    name: "company_documents",
  });

  // Create query embedding
  const queryEmbedding = await embeddingModel.embedQuery(query);

  // Search for relevant documents
  const results = await collection.query({
    queryEmbeddings: [queryEmbedding],
    nResults: 2,
    include: ["documents", "metadatas", "distances"],
  });

  // Convert results into LangChain Documents
  const ids = results.ids[0] ?? [];
  const documents = results.documents[0] ?? [];
  const metadatas = results.metadatas[0] ?? [];

  const relevantDocs = documents.flatMap((content, index) => {
    if (content === null) return [];

    const id = ids[index];

    return [
      new Document({
        ...(id !== undefined && { id }),
        pageContent: content,
        metadata: {
          ...(metadatas[index] ?? {}),
        },
      }),
    ];
  });

  console.log(`User Query: ${query}`);

  // Display results
  console.log("--- Context ---");

  // relevantDocs.forEach((doc, index) => {
  //   console.log(`Document ${index + 1}:`);
  //   console.log(doc.pageContent);
  //   console.log("");
  // });

  return relevantDocs;
};

export default retrieveDocuments;

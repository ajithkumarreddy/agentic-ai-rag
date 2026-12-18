import { TaskType } from "@google/generative-ai";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { ChromaClient } from "chromadb";

// embedding model
const embeddingModel = new GoogleGenerativeAIEmbeddings({
  model: "gemini-embeddings-001",
  taskType: TaskType.RETRIEVAL_QUERY,
});

// chroma
const chromaClient = new ChromaClient();

// query
const query = "How much did Microsoft pay to acquire GitHub?";

// collections
const collections = await chromaClient.getCollection({
  name: "company_documents",
});

// query embeddings
const queryEmbedding = await embeddingModel.embedQuery(query);

// method 1
const results = await collections.query({
  queryEmbeddings: [queryEmbedding],
  nResults: 3,
  include: ["documents", "metadatas", "distances"],
});

const docs = results.documents[0] ?? [];
const distances = results.distances?.[0] ?? [];

// method 2
const scoreThreshold = 0.3;

const filtered = docs.map((content, i) => {
    return {
        content,
        similarity: 1 - (distances[i] ?? 1)
    }
}).filter((item) => item >= scoreThreshold)

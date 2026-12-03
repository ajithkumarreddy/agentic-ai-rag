import type { Document } from "@langchain/core/documents";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

const generateEmbeddings = async (chunks: Document[]): Promise<number[][]> => {
  console.log("Generating embeddings using Google Gemini...");

  if (chunks.length === 0) {
    throw new Error("No document chunks provided for embedding.");
  }

  // Initialize Google Gemini embedding model
  const embeddingModel = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001",
  });

  // Extract text content from document chunks
  const texts = chunks.map((chunk) => chunk.pageContent);

  // Generate embeddings for all chunks
  const embeddings = await embeddingModel.embedDocuments(texts);

  // Validate embedding results
  if (embeddings.length !== chunks.length) {
    throw new Error(
      "Number of embeddings does not match the number of document chunks.",
    );
  }

  console.log(`Total chunks: ${chunks.length}`);
  console.log(`Total embeddings generated: ${embeddings.length}`);
  console.log(`Embedding dimensions: ${expectedDimensions}`);

  return embeddings;
};

export default generateEmbeddings;

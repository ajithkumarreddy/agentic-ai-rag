import { TaskType } from "@google/generative-ai";
import type { Document } from "@langchain/core/documents";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

// sleep
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const generateEmbeddings = async (chunks: Document[]): Promise<number[][]> => {
  console.log("Generating embeddings using Google Gemini...");

  if (chunks.length === 0) {
    throw new Error("No document chunks provided for embedding.");
  }

  // Initialize Google Gemini embedding model
  const embeddingModel = new GoogleGenerativeAIEmbeddings({
    model: "gemini-embedding-001",
    taskType: TaskType.RETRIEVAL_DOCUMENT,
  });

  // extract only valid chunks
  const validChunks = chunks.filter(
    (chunk) => chunk.pageContent.trim().length > 0,
  );

  // Extract text content from document chunks
  const texts = validChunks.map((chunk) => chunk.pageContent);

  // Generate embeddings for all chunks
  let embeddings = [];
  const batchSize = 40;
  const numberOfBatches = Math.ceil(validChunks.length / batchSize);

  for (let index = 0; index < numberOfBatches; index++) {
    const start = index * batchSize;
    const end = start + batchSize;

    // wait
    if (index > 0) {
      console.log(
        `Waiting 60 seconds before batch ${index + 1}, start: ${start}, end: ${end}`,
      );
      await sleep(60_000);
    }

    const currentBatchTexts = texts.slice(start, end);
    const currentBatchEmbeddings =
      await embeddingModel.embedDocuments(currentBatchTexts);

    console.log(
      `Batch ${index + 1} embedding dimensions: ${currentBatchEmbeddings[0]?.length}`,
    );

    embeddings.push(...currentBatchEmbeddings);
  }

  // Validate embedding results
  if (embeddings.length !== chunks.length) {
    throw new Error(
      "Number of embeddings does not match the number of document chunks.",
    );
  }

  console.log(`Total chunks: ${chunks.length}`);
  console.log(`Total embeddings generated: ${embeddings.length}`);
  console.log(`Embedding dimensions: ${embeddings[0]?.length}`);

  return embeddings;
};

export default generateEmbeddings;

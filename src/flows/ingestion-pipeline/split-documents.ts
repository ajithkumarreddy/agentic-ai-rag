import { CharacterTextSplitter } from "@langchain/textsplitters";
import type { Document } from "langchain";

const splitDocuments = async (
  documents: Document[],
  chunkSize: number = 1000,
  chunkOverlap: number = 0,
) => {
  console.log("Splitting documents into chunks...");

  // Initialize text splitter
  const textSplitter = new CharacterTextSplitter({
    chunkSize,
    chunkOverlap,
  });

  // Split documents into chunks
  const chunks = await textSplitter.splitDocuments(documents);

  // Check if chunks were generated
  if (chunks.length === 0) {
    throw new Error("No chunks were generated from the documents.");
  }

  // Display first 5 chunks
  chunks.slice(0, 5).forEach((chunk, index) => {
    console.log(`\n--- Chunk ${index + 1} ---`);
    console.log(`Source: ${chunk.metadata.source}`);
    console.log(`Length: ${chunk.pageContent.length} characters`);
    console.log("Content:");
    console.log(chunk.pageContent);
    console.log("-".repeat(50));
  });

  // Display remaining chunk count
  if (chunks.length > 5) {
    console.log(`\n... and ${chunks.length - 5} more chunks`);
  }

  return chunks;
};

export default splitDocuments;

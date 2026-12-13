import {
  CharacterTextSplitter,
  RecursiveCharacterTextSplitter,
} from "@langchain/textsplitters";
import type { Document } from "langchain";

const splitDocuments = async (
  documents: Document[],
  chunkSize: number = 2000,
  chunkOverlap: number = 0,
): Promise<Document[]> => {
  console.log("Splitting documents into chunks...");

  const textSplitter = new CharacterTextSplitter({
    chunkSize,
    chunkOverlap,
    separator: "\n\n",
  });

  // or recursive text splitter
  // const textSplitter = new RecursiveCharacterTextSplitter({
  //   chunkSize,
  //   chunkOverlap,
  //   separators: ["\n\n", "\n", ".", ",", " "],
  // });

  const chunks = await textSplitter.splitDocuments(documents);

  if (chunks.length === 0) {
    throw new Error("No chunks were generated from the documents.");
  }

  // Assign unique IDs to chunks
  const chunksWithIds: Document[] = chunks.map((chunk, index) => ({
    ...chunk,
    id: crypto.randomUUID(),
    metadata: {
      ...chunk.metadata,
      chunkIndex: index,
    },
  }));

  chunksWithIds.slice(0, 5).forEach((chunk, index) => {
    console.log(`\n--- Chunk ${index + 1} ---`);
    console.log(`ID: ${chunk.id}`);
    console.log(`Source: ${chunk.metadata.source}`);
    console.log(`Length: ${chunk.pageContent.length} characters`);
    console.log(chunk.pageContent);
  });

  return chunksWithIds;
};

export default splitDocuments;

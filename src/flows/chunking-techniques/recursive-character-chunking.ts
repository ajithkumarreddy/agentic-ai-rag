import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import loadDocuments from "../basic-rag-system/ingestion-pipeline/load-documents.js";
import type { Document } from "langchain";

async function main() {
  // load documents
  const docs = await loadDocuments();

  const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 100,
    chunkOverlap: 0,
    separators: ["\n\n", "\n", ",", ".", " "],
  });

  const chunks = await textSplitter.splitDocuments(docs);

  if (chunks.length === 0) {
    throw new Error("No chunks were generated from the documents.");
  }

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
}

main().catch(console.error);

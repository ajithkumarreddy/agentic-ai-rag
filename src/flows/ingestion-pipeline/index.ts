import "dotenv/config";
import loadDocuments from "./load-documents.js";
import splitDocuments from "./split-documents.js";
import generateEmbeddings from "./generate-embeddings.js";
import storeVectors from "./store-vectors.js";

async function main() {
  // load documents
  const documents = await loadDocuments();

  // chunk documents
  const chunks = await splitDocuments(documents);

  // generate embeddings
  const embeddings = await generateEmbeddings(chunks);

  // store in vector DB
  await storeVectors(chunks, embeddings);

  console.log("\n=== Ingestion Completed ===");
}

main().catch(console.error);

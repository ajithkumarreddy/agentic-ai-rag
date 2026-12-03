import "dotenv/config";
import loadDocuments from "./load-documents.js";
import splitDocuments from "./split-documents.js";

async function main() {
  // load documents
  const documents = await loadDocuments();

  // chunk documents
  const chunks = await splitDocuments(documents);
}

main().catch(console.error);

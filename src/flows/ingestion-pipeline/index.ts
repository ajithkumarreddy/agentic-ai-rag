import { CharacterTextSplitter } from "@langchain/textsplitters";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { ChromaClient } from "chromadb";

import loadDocuments from "./load-documents.js";

async function main() {
    // load documents
    const documents = loadDocuments();

    // chunk documents
}

main().catch(console.error);

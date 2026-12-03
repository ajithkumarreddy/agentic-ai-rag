import fs from "node:fs";
import path from "node:path";

import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";

/**
 * Loads all text documents from a directory.
 *
 * @param docsPath - Directory containing the text documents.
 * @returns A promise that resolves to an array of loaded documents.
 *
 * @example
 * ```ts
 * const documents = await loadDocuments("docs");
 *
 * // [
 * //   {
 * //     pageContent: "Google LLC is an American multinational...",
 * //     metadata: {
 * //       source: "/project/docs/google.txt",
 * //     },
 * //   },
 * // ]
 * ```
 */

const loadDocuments = async (docsPath: string = "docs") => {
  console.log(`Loading documents from ${docsPath}...`);

  // check if docsPath directory exists
  const absolutePath = path.resolve(docsPath);

  if (
    !fs.existsSync(absolutePath) ||
    !fs.statSync(absolutePath).isDirectory()
  ) {
    throw new Error(
      `The directory ${docsPath} does not exist. Please create it and add your files.`,
    );
  }

  // load all .txt files
  const loader = new DirectoryLoader(
    absolutePath,
    {
      ".txt": (filePath) => new TextLoader(filePath),
    },
    false, // nested folders
  );

  const documents = await loader.load();

  // check if documents were found
  if (documents.length === 0) {
    throw new Error(
      `No .txt files found in ${docsPath}. Please add your company documents.`,
    );
  }

  documents.slice(0, 2).forEach((doc, index) => {
    // console.log(`\nDocument ${index + 1}:`);
    // console.log(`Source: ${doc.metadata.source}`);
    // console.log(`Content length: ${doc.pageContent.length} characters`);
    // console.log(`Content preview: ${doc.pageContent.slice(0, 100)}...`);
    // console.log("Metadata:", doc.metadata);
  });

  return documents;
};

export default loadDocuments;

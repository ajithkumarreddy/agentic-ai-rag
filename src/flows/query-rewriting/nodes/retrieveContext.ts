import retrieveDocuments from "../../basic-rag-system/retrieval-pipeline/index.js";
import type GraphState from "../graphState.js";

// node
const retrieveContext = async (state: typeof GraphState.State) => {
  const { standaloneQuery } = state;

  const docs = await retrieveDocuments(standaloneQuery);

  const context = docs.map((doc) => doc.pageContent).join("\n\n");

  console.log("\n--- Retrieved Documents ---");
  console.log("Query:", standaloneQuery);
  console.log("Documents:", docs.length);

  return {
    context,
  };
};

export default retrieveContext;

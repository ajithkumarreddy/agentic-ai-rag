import { MessagesValue, StateSchema } from "@langchain/langgraph";
import z from "zod";

// graph state
const GraphState = new StateSchema({
  messages: MessagesValue,
  query: z.string(),
  standaloneQuery: z.string(),
  context: z.string(),
});

export default GraphState;

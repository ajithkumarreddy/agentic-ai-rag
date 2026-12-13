import { model } from "../../agent/index.js";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";

// Agentic chunking
async function main() {
  const sample_text = `Tesla's Q3 Results
      Tesla reported record revenue of $25.2B in Q3 2024.
      The company exceeded analyst expectations by 15%.
      Revenue growth was driven by strong vehicle deliveries.

      Model Y Performance
      The Model Y became the best-selling vehicle globally, with 350,000 units sold.
      Customer satisfaction ratings reached an all-time high of 96%.
      Model Y now represents 60% of Tesla's total vehicle sales.

      Production Challenges
      Supply chain issues caused a 12% increase in production costs.
      Tesla is working to diversify its supplier base.
      New manufacturing techniques are being implemented to reduce costs.`;

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      `You are an expert in document segmentation and semantic chunking.

      Strictly: Split the user's text into logical, meaningful chunks of around 200 characters 
      at natural topic boundaries.

      Preserve the original text verbatim without summarizing, rewriting, or omitting anything.`,
    ],
    ["human", "{text}"],
  ]);

  const chunkSchema = z.object({
    chunks: z
      .array(z.string())
      .describe(
        "Exact substrings from the input text split at natural topic boundaries, around 200 characters or less each.",
      ),
  });

  const structuredModel = model.withStructuredOutput(chunkSchema);
  const chain = prompt.pipe(structuredModel);

  const response = await chain.invoke({ text: sample_text });
  const chunks = response?.chunks ?? [];

  chunks.forEach((chunk, index) => {
    console.log(`\n--- Chunk ${index + 1} (${chunk.length} chars) ---`);
    console.log(chunk.trim());
  });
}

main().catch(console.error);

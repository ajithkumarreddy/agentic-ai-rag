import { Document } from "@langchain/core/documents";

// Sample company documents
const chunks: string[] = [
  "Microsoft acquired GitHub for 7.5 billion dollars in 2018.",

  "Tesla Cybertruck production ramp begins in 2024.",

  "Google is a large technology company with global operations.",

  "Tesla reported strong quarterly results. Tesla continues to lead in electric vehicles. Tesla announced new manufacturing facilities.",

  "SpaceX develops Starship rockets for Mars missions.",

  "The tech giant acquired the code repository platform for software development.",

  "NVIDIA designs Starship architecture for their new GPUs.",

  "Tesla Tesla Tesla financial quarterly results improved significantly.",

  "Cybertruck reservations exceeded company expectations.",

  "Microsoft is a large technology company with global operations.",

  "Apple announced new iPhone features for developers.",

  "The apple orchard harvest was excellent this year.",

  "Python programming language is widely used in AI.",

  "The python snake can grow up to 20 feet long.",

  "Java coffee beans are imported from Indonesia.",

  "Java programming requires understanding of object-oriented concepts.",

  "Orange juice sales increased during winter months.",

  "Orange County reported new housing developments.",
];

// Convert strings into LangChain Document objects
export const documents: Document[] = chunks.map(
  (chunk, index) =>
    new Document({
      pageContent: chunk,
      metadata: {
        source: `chunk_${index}`,
        id: index,
      },
    }),
);

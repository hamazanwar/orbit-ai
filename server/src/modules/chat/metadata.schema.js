
import { z } from "zod";

export const metadataSchema = z.object({
  topic: z.string(),
  
  category: z.enum([
    "programming",
    "education",
    "technology",
    "business",
    "general",
    "other",
  ]),

  sentiment: z.enum([
    "positive",
    "negative",
    "neutral",
    "curious",
  ]),

  difficulty: z.enum([
    "beginner",
    "intermediate",
    "advanced",
  ]),

  keywords: z.array(z.string()).max(10),
});

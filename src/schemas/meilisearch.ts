import z from "zod";

export const searchConfigSchema = z.discriminatedUnion("provider", [
  z.object({
    host: z.string(),
    apiKey: z.string(),
  }),
]);

export const searchOptionsSchema = z.discriminatedUnion("provider", [
  z.object({
    host: z.string().optional(),
    apiKey: z.string().optional(),
  }),
]);

export const searchSchema = z.object({
  primaryKey: z.string().optional(),
  scope: z.array(z.string()).optional(),
  query: z
    .object({
      searchableAttributes: z.array(z.string()),
    })
    .optional(),
  filters: z
    .array(
      z.object({
        kind: z.enum(["refinementList", "hierarchicalMenu", "menu"]),
        attribute: z.string(),
      }),
    )
    .optional(),
  sortableAttributes: z.array(z.string()).optional(),
  rankingRules: z.array(z.string()).optional(),
  displayedAttributes: z.array(z.string()).optional(),
});

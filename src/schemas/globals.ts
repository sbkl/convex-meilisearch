import z from "zod";

export const globalSchema = z.object({
  searchSchema: z.record(
    z.string(),
    z.record(
      z.string(),
      z.object({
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
      }),
    ),
  ),
  refCount: z.number(),
});

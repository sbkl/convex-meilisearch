import z from "zod";
import { zid } from "convex-helpers/server/zod4";

export const articleSchema = z.object({
  organisationId: zid("organisations"),
  materialId: zid("materials"),
  materialIdentifier: z.string(),
  identifier: z.string(),
  size: z.string(),
});

export const articleUploadSchema = z.array(
  articleSchema.pick({
    materialId: true,
    materialIdentifier: true,
    identifier: true,
    size: true,
  })
);

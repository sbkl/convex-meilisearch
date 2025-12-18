import z from "zod";
import { zid } from "convex-helpers/server/zod4";

export const inventoryUploadSchema = z.object({
  articleIdentifier: z.string(),
  materialIdentifier: z.string(),
  description: z.string(),
  hierarchyLevel1: z.string(),
  hierarchyLevel2: z.string(),
  hierarchyLevel3: z.string(),
  sport: z.string(),
  team: z.string(),
  size: z.string(),
  units: z.number(),
});

export const inventorySchema = z.object({
  organisationId: zid("organisations"),
  materialId: zid("materials"),
  articleId: zid("articles"),
  articleIdentifier: z.string(),
  materialIdentifier: z.string(),
  size: z.string(),
  units: z.number(),
});

export const inventoryMaterialUploadSchema = z.array(
  z.object({
    materialId: zid("materials"),
    articleId: zid("articles"),
    materialIdentifier: z.string(),
    articleIdentifier: z.string(),
    size: z.string(),
    units: z.number(),
  }),
);

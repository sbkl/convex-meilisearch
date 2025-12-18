import { zid } from "convex-helpers/server/zod4";
import z from "zod";

export const indexStatusSchema = z.enum(["stalled", "syncing", "synced"]);

export const indexSchema = z.object({
  configId: zid("globals"),
  name: z.string(),
  tableName: z.string(),
  namespace: z.string(),
  primaryKey: z.string(),
  scope: z.record(z.string(), z.any()).optional(),
  searchableAttributes: z.array(z.string()),
  filterableAttributes: z.array(z.string()),
  sortableAttributes: z.array(z.string()),
  status: indexStatusSchema,
});

export type IndexSchema = z.infer<typeof indexSchema>;

export const searchIndexSyncKindSchema = z.union([
  z.literal("create"),
  z.literal("update"),
  z.literal("delete"),
]);

export const searchIndexSyncStatusSchema = z.enum([
  "queued",
  "pending",
  "completed",
  "failed",
]);

export const searchIndexSyncSchema = z.object({
  scope: z.string(),
  kind: searchIndexSyncKindSchema,
  tableName: z.string(),
  recordsSynced: z.number(),
  recordsTotal: z.number(),
  progress: z.number(),
  status: searchIndexSyncStatusSchema,
  lastSyncedAt: z.number().optional(),
  workflowId: z.string().optional(),
});

export type SearchIndexSyncSchema = z.infer<typeof searchIndexSyncSchema>;

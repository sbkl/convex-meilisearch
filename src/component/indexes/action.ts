import { zodToConvex } from "convex-helpers/server/zod4";
import { action } from "../_generated/server";
import { searchConfigSchema, searchSchema } from "../../schemas/meilisearch";
import { v } from "convex/values";
import { internal } from "../_generated/api";
import { getSearchClient } from "../meilisearch";
import { getIndexName } from "../utils";
import type { EnqueuedTask } from "meilisearch";

export const createIndex = action({
  args: {
    config: zodToConvex(searchConfigSchema),
    schema: zodToConvex(searchSchema),
    tableName: v.string(),
    namespace: v.string(),
    scopeValues: v.optional(v.record(v.string(), v.any())),
  },
  async handler(ctx, args) {
    const searchClient = getSearchClient(args.config);

    const indexName = getIndexName({
      namespace: args.namespace,
      scope: args.schema.scope,
      scopeValues: args.scopeValues,
      tableName: args.tableName,
    });

    await searchClient.createIndex(indexName, args.schema);

    await ctx.runMutation(internal.indexes.internal.mutation.createIndex, {
      schema: args.schema,
      tableName: args.tableName,
      name: indexName,
      scopeValues: args.scopeValues,
      namespace: args.namespace,
    });

    return indexName;
  },
});

export const listIndexes = action({
  args: {
    config: zodToConvex(searchConfigSchema),
  },
  async handler(_ctx, args) {
    const searchClient = getSearchClient(args.config);
    return await searchClient.listIndexes();
  },
});

export const addDocuments = action({
  args: {
    config: zodToConvex(searchConfigSchema),
    tableName: v.string(),
    namespace: v.string(),
    scope: v.optional(v.array(v.string())),
    scopeValues: v.optional(v.record(v.string(), v.any())),
    documents: v.array(v.any()),
  },
  async handler(_ctx, args): Promise<EnqueuedTask> {
    const indexName = getIndexName({
      namespace: args.namespace,
      scope: args.scope,
      scopeValues: args.scopeValues,
      tableName: args.tableName,
    });

    const searchClient = getSearchClient(args.config);
    return await searchClient.addDocuments(indexName, args.documents);
  },
});

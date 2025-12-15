import {
  actionGeneric,
  httpActionGeneric,
  internalActionGeneric,
  mutationGeneric,
  queryGeneric,
} from "convex/server";
import type { GenericDataModel } from "convex/server";
import { ConvexError } from "convex/values";
import type { ComponentApi } from "../component/_generated/component";
import {
  type SchemaFor,
  type ScopeValuesExactFor,
  type TablesWithoutScope,
  type TablesWithScope,
} from "../types/client";
import {
  assertNoDuplicatesInSchema,
  isActionCtx,
  isMutationCtx,
  type ActionCtx,
  type MutationCtx,
} from "./utils";
import z from "zod";
import type {
  searchConfigSchema,
  searchOptionsSchema,
} from "../schemas/meilisearch";

export class Search<
  DataModel extends GenericDataModel,
  const TSchema extends SchemaFor<DataModel>,
> {
  private config: z.infer<typeof searchConfigSchema>;

  constructor(
    public component: ComponentApi,
    providerOptions: z.infer<typeof searchOptionsSchema>,
    private readonly schema: TSchema,
  ) {
    this.config = this.resolveConfig(providerOptions);
    assertNoDuplicatesInSchema(this.schema);
  }

  private resolveConfig(
    options: z.infer<typeof searchOptionsSchema>,
  ): z.infer<typeof searchConfigSchema> {
    const host = z
      .string()
      .safeParse(options.host ?? process.env.MEILISEARCH_HOST);
    const apiKey = z
      .string()
      .safeParse(options.apiKey ?? process.env.MEILISEARCH_ADMIN_API_KEY);

    if (host.success && apiKey.success) {
      return {
        host: host.data,
        apiKey: apiKey.data,
      };
    }

    const envVars = "MEILISEARCH_HOST and MEILISEARCH_ADMIN_API_KEY";

    throw new Error(`Invalid provider options for Meilisearch. You must either:
      - Provide the necessary credentials in the options to the Search constructor
      - Set the ${envVars} environment variables in the convex dashboard`);
  }

  exposeApi() {
    return {
      syncConfig: internalActionGeneric({
        args: {},
        handler: async (ctx) => {
          const searchSchema = this.schema;

          if (!searchSchema) return;

          return await ctx.runAction(
            this.component.globals.action.syncSearchSchema,
            {
              searchSchema: searchSchema as Record<string, any>,
            },
          );
        },
      }),
    };
  }

  public async listIndexes(ctx: ActionCtx) {
    return await ctx.runAction(this.component.indexes.action.listIndexes, {
      config: this.config,
    });
  }

  public async createIndex<TableName extends TablesWithoutScope<TSchema>>(
    ctx: ActionCtx | MutationCtx,
    tableName: TableName,
  ): Promise<string>;
  public async createIndex<TableName extends TablesWithScope<TSchema>>(
    ctx: ActionCtx | MutationCtx,
    tableName: TableName,
    scopeValues: ScopeValuesExactFor<DataModel, TSchema, TableName>,
  ): Promise<string>;
  public async createIndex<TableName extends TablesWithScope<TSchema>>(
    ctx: ActionCtx | MutationCtx,
    tableName: TableName,
    scopeValues?: ScopeValuesExactFor<DataModel, TSchema, TableName>,
  ): Promise<string> {
    const tableSchema = this.schema[tableName];

    if (!tableSchema) {
      throw new ConvexError(`Table schema not found for table: ${tableName}`);
    }
    if (isActionCtx(ctx)) {
      await ctx.runAction(this.component.indexes.action.createIndex, {
        config: this.config,
        schema: tableSchema as any,
        tableName,
        scopeValues,
      });

      return "success";
    }

    if (isMutationCtx(ctx)) {
      await ctx.scheduler.runAfter(
        0,
        this.component.indexes.action.createIndex,
        {
          config: this.config,
          schema: tableSchema as any,
          tableName,
          scopeValues,
        },
      );
      return "success";
    }

    throw new Error("Invalid context");
  }
}

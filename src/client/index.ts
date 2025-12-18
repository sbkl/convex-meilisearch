import { internalActionGeneric } from "convex/server";
import type { GenericDataModel } from "convex/server";
import { ConvexError } from "convex/values";
import type { ComponentApi } from "../component/_generated/component";
import {
  type SchemaFor,
  type ScopeValuesExactFor,
  type NamespacesWithoutScope,
  type NamespacesWithScope,
  type DocFor,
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
import type { EnqueuedTask } from "meilisearch";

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
    assertNoDuplicatesInSchema(this.schema as any); // Type check might fail with new schema structure if strict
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

  public async createIndex<
    TableName extends keyof TSchema & string,
    Namespace extends NamespacesWithoutScope<TSchema, TableName>,
  >(
    ctx: ActionCtx | MutationCtx,
    tableName: TableName,
    namespace: Namespace,
  ): Promise<string>;
  public async createIndex<
    TableName extends keyof TSchema & string,
    Namespace extends NamespacesWithScope<TSchema, TableName>,
  >(
    ctx: ActionCtx | MutationCtx,
    tableName: TableName,
    namespace: Namespace,
    scopeValues: ScopeValuesExactFor<DataModel, TSchema, TableName, Namespace>,
  ): Promise<string>;
  public async createIndex<
    TableName extends keyof TSchema & string,
    Namespace extends keyof TSchema[TableName] & string,
  >(
    ctx: ActionCtx | MutationCtx,
    tableName: TableName,
    namespace: Namespace,
    scopeValues?: ScopeValuesExactFor<DataModel, TSchema, TableName, Namespace>,
  ): Promise<string> {
    const tableSchema = (this.schema[tableName] as any)?.[namespace];

    if (!tableSchema) {
      throw new ConvexError(
        `Table schema not found for table: ${tableName} and namespace: ${namespace}`,
      );
    }
    if (isActionCtx(ctx)) {
      await ctx.runAction(this.component.indexes.action.createIndex, {
        config: this.config,
        schema: tableSchema,
        tableName,
        namespace,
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
          schema: tableSchema,
          tableName,
          namespace,
          scopeValues,
        },
      );
      return "success";
    }

    throw new Error("Invalid context");
  }

  public async addDocuments<
    TableName extends keyof TSchema & string,
    Namespace extends NamespacesWithoutScope<TSchema, TableName>,
    ScopeValues extends undefined,
    Documents extends DocFor<DataModel, TableName>[],
  >(
    ctx: ActionCtx,
    tableName: TableName,
    namespace: Namespace,
    scopeValues: ScopeValues,
    documents: Documents,
  ): Promise<EnqueuedTask>;
  public async addDocuments<
    TableName extends keyof TSchema & string,
    Namespace extends NamespacesWithScope<TSchema, TableName>,
    ScopeValues extends ScopeValuesExactFor<
      DataModel,
      TSchema,
      TableName,
      Namespace
    >,
    Documents extends DocFor<DataModel, TableName>[],
  >(
    ctx: ActionCtx,
    tableName: TableName,
    namespace: Namespace,
    scopeValues: ScopeValues,
    documents: Documents,
  ): Promise<EnqueuedTask>;
  public async addDocuments<
    TableName extends keyof TSchema & string,
    Namespace extends keyof TSchema[TableName] & string,
    ScopeValues extends
      | ScopeValuesExactFor<DataModel, TSchema, TableName, Namespace>
      | undefined,
    Documents extends DocFor<DataModel, TableName>[],
  >(
    ctx: ActionCtx,
    tableName: TableName,
    namespace: Namespace,
    scopeValues: ScopeValues,
    documents: Documents,
  ): Promise<EnqueuedTask> {
    const tableSchema = this.schema[tableName]?.[namespace];

    if (!tableSchema) {
      throw new ConvexError(
        `Table schema not found for table: ${tableName} and namespace: ${namespace}`,
      );
    }

    return await ctx.runAction(this.component.indexes.action.addDocuments, {
      config: this.config,
      scope: tableSchema.scope ? [...tableSchema.scope] : undefined,
      tableName,
      namespace,
      scopeValues,
      documents,
    });
  }
}

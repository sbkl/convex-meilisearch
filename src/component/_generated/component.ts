/* eslint-disable */
/**
 * Generated `ComponentApi` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type { FunctionReference } from "convex/server";

/**
 * A utility for referencing a Convex component's exposed API.
 *
 * Useful when expecting a parameter like `components.myComponent`.
 * Usage:
 * ```ts
 * async function myFunction(ctx: QueryCtx, component: ComponentApi) {
 *   return ctx.runQuery(component.someFile.someQuery, { ...args });
 * }
 * ```
 */
export type ComponentApi<Name extends string | undefined = string | undefined> =
  {
    globals: {
      action: {
        syncSearchSchema: FunctionReference<
          "action",
          "internal",
          {
            searchSchema: Record<
              string,
              Record<
                string,
                {
                  filters?: Array<{
                    attribute: string;
                    kind: "refinementList" | "hierarchicalMenu" | "menu";
                  }>;
                  primaryKey?: string;
                  query?: { searchableAttributes: Array<string> };
                  scope?: Array<string>;
                  sortableAttributes?: Array<string>;
                }
              >
            >;
          },
          any,
          Name
        >;
      };
    };
    indexes: {
      action: {
        addDocuments: FunctionReference<
          "action",
          "internal",
          {
            config: { apiKey: string; host: string };
            documents: Array<any>;
            namespace: string;
            scope?: Array<string>;
            scopeValues?: Record<string, any>;
            tableName: string;
          },
          any,
          Name
        >;
        createIndex: FunctionReference<
          "action",
          "internal",
          {
            config: { apiKey: string; host: string };
            namespace: string;
            schema: {
              displayedAttributes?: Array<string>;
              filters?: Array<{
                attribute: string;
                kind: "refinementList" | "hierarchicalMenu" | "menu";
              }>;
              primaryKey?: string;
              query?: { searchableAttributes: Array<string> };
              rankingRules?: Array<string>;
              scope?: Array<string>;
              sortableAttributes?: Array<string>;
            };
            scopeValues?: Record<string, any>;
            tableName: string;
          },
          any,
          Name
        >;
        listIndexes: FunctionReference<
          "action",
          "internal",
          { config: { apiKey: string; host: string } },
          any,
          Name
        >;
      };
    };
  };

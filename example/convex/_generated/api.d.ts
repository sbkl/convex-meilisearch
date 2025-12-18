/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as articles_internal_mutation from "../articles/internal/mutation.js";
import type * as articles_table from "../articles/table.js";
import type * as excel from "../excel.js";
import type * as http from "../http.js";
import type * as inventory_internal_action from "../inventory/internal/action.js";
import type * as inventory_internal_mutation from "../inventory/internal/mutation.js";
import type * as inventory_internal_query from "../inventory/internal/query.js";
import type * as inventory_internal_workflow from "../inventory/internal/workflow.js";
import type * as inventory_table from "../inventory/table.js";
import type * as materials_action from "../materials/action.js";
import type * as materials_internal_action from "../materials/internal/action.js";
import type * as materials_internal_migrations from "../materials/internal/migrations.js";
import type * as materials_internal_mutation from "../materials/internal/mutation.js";
import type * as materials_internal_query from "../materials/internal/query.js";
import type * as materials_internal_workflow from "../materials/internal/workflow.js";
import type * as materials_table from "../materials/table.js";
import type * as organisations_mutation from "../organisations/mutation.js";
import type * as organisations_table from "../organisations/table.js";
import type * as schemas_articles from "../schemas/articles.js";
import type * as schemas_inventory from "../schemas/inventory.js";
import type * as schemas_materials from "../schemas/materials.js";
import type * as schemas_organisations from "../schemas/organisations.js";
import type * as search from "../search.js";
import type * as types from "../types.js";
import type * as utils from "../utils.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "articles/internal/mutation": typeof articles_internal_mutation;
  "articles/table": typeof articles_table;
  excel: typeof excel;
  http: typeof http;
  "inventory/internal/action": typeof inventory_internal_action;
  "inventory/internal/mutation": typeof inventory_internal_mutation;
  "inventory/internal/query": typeof inventory_internal_query;
  "inventory/internal/workflow": typeof inventory_internal_workflow;
  "inventory/table": typeof inventory_table;
  "materials/action": typeof materials_action;
  "materials/internal/action": typeof materials_internal_action;
  "materials/internal/migrations": typeof materials_internal_migrations;
  "materials/internal/mutation": typeof materials_internal_mutation;
  "materials/internal/query": typeof materials_internal_query;
  "materials/internal/workflow": typeof materials_internal_workflow;
  "materials/table": typeof materials_table;
  "organisations/mutation": typeof organisations_mutation;
  "organisations/table": typeof organisations_table;
  "schemas/articles": typeof schemas_articles;
  "schemas/inventory": typeof schemas_inventory;
  "schemas/materials": typeof schemas_materials;
  "schemas/organisations": typeof schemas_organisations;
  search: typeof search;
  types: typeof types;
  utils: typeof utils;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  convexMeilisearch: import("@sbkl/convex-meilisearch/_generated/component.js").ComponentApi<"convexMeilisearch">;
  workflowInventoryUpload: import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflowInventoryUpload">;
  workflowAddMaterialDocuments: import("@convex-dev/workflow/_generated/component.js").ComponentApi<"workflowAddMaterialDocuments">;
  migrationMaterialInventoryField: import("@convex-dev/migrations/_generated/component.js").ComponentApi<"migrationMaterialInventoryField">;
};

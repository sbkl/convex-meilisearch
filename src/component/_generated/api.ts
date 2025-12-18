/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as globals_action from "../globals/action.js";
import type * as globals_internal_mutation from "../globals/internal/mutation.js";
import type * as globals_table from "../globals/table.js";
import type * as indexes_action from "../indexes/action.js";
import type * as indexes_internal_mutation from "../indexes/internal/mutation.js";
import type * as indexes_table from "../indexes/table.js";
import type * as meilisearch from "../meilisearch.js";
import type * as utils from "../utils.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import { anyApi, componentsGeneric } from "convex/server";

const fullApi: ApiFromModules<{
  "globals/action": typeof globals_action;
  "globals/internal/mutation": typeof globals_internal_mutation;
  "globals/table": typeof globals_table;
  "indexes/action": typeof indexes_action;
  "indexes/internal/mutation": typeof indexes_internal_mutation;
  "indexes/table": typeof indexes_table;
  meilisearch: typeof meilisearch;
  utils: typeof utils;
}> = anyApi as any;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
> = anyApi as any;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
> = anyApi as any;

export const components = componentsGeneric() as unknown as {};

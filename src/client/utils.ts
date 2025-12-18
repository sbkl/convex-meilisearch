import type {
  GenericDataModel,
  GenericActionCtx,
  GenericMutationCtx,
  GenericQueryCtx,
  TableNamesInDataModel,
} from "convex/server";
import { SCHEMA_PROPS, type SchemaFor } from "../types";

export type QueryCtx = Pick<GenericQueryCtx<GenericDataModel>, "runQuery">;
export type MutationCtx = Pick<
  GenericMutationCtx<GenericDataModel>,
  "runQuery" | "runMutation" | "scheduler"
>;
export type ActionCtx = Pick<
  GenericActionCtx<GenericDataModel>,
  "runQuery" | "runMutation" | "runAction"
>;

export function isActionCtx(ctx: ActionCtx | MutationCtx): ctx is ActionCtx {
  return "runAction" in ctx;
}

export function isMutationCtx(
  ctx: ActionCtx | MutationCtx,
): ctx is MutationCtx {
  return "scheduler" in ctx;
}

function findDuplicates(arr: readonly string[]): string[] {
  const seen = new Set<string>();
  const dupes = new Set<string>();

  for (const item of arr) {
    if (seen.has(item)) dupes.add(item);
    else seen.add(item);
  }

  return [...dupes];
}

export function assertNoDuplicatesInSchema<DataModel extends GenericDataModel>(
  schema: SchemaFor<DataModel>,
): void {
  const issues: string[] = [];

  for (const [tableName, tableConfig] of Object.entries(schema) as Array<
    [
      TableNamesInDataModel<DataModel> & string,
      SchemaFor<DataModel>[TableNamesInDataModel<DataModel>],
    ]
  >) {
    if (!tableConfig) continue;

    for (const [namespace, config] of Object.entries(tableConfig)) {
      if (!config) continue;

      for (const prop of SCHEMA_PROPS) {
        console.log("prop", prop);
        const arr = (config as any)?.[prop];
        if (
          typeof arr === "object" &&
          prop === "query" &&
          "searchableAttributes" in arr
        ) {
          const dupes = findDuplicates(arr.searchableAttributes);
          if (dupes.length > 0) {
            issues.push(
              `${tableName}.${namespace}.${prop}.searchableAttributes: ${dupes.join(
                ", ",
              )}`,
            );
          }
          continue;
        }
        if (prop === "filters" && Array.isArray(arr) && prop === "filters") {
          const attributes = arr?.reduce<string[]>((acc, f) => {
            if (typeof f === "object" && "attribute" in f) {
              acc.push(f.attribute);
            }
            return acc;
          }, []);
          const dupes = findDuplicates(attributes);
          if (dupes.length > 0) {
            issues.push(
              `${tableName}.${namespace}.${prop}.filters: ${dupes.join(", ")}`,
            );
          }
          continue;
        }

        if (!arr) continue;

        if (Array.isArray(arr)) {
          if (arr.length === 0) continue;
        }

        const dupes = findDuplicates(arr as readonly string[]);
        if (dupes.length > 0) {
          issues.push(`${tableName}.${namespace}.${prop}: ${dupes.join(", ")}`);
        }
      }
    }
  }

  if (issues.length > 0) {
    throw new Error(
      [
        "Schema contains duplicate values.",
        ...issues.map((i) => `- ${i}`),
      ].join("\n"),
    );
  }
}

import isEqual from "lodash/isEqual";
import isNil from "lodash/isNil";

export function areStringArraysEqual(
  arr1: string[] | null | undefined,
  arr2: string[] | null | undefined,
): boolean {
  if (isNil(arr1) && isNil(arr2)) return true;
  if (isNil(arr1) || isNil(arr2)) return false;
  return isEqual(arr1, arr2);
}

interface GetIndexNameArgs {
  tableName: string;
  namespace: string;
  scope?: string[];
  scopeValues?: Record<string, any>;
}
export function getIndexName({
  tableName,
  namespace,
  scope,
  scopeValues,
}: GetIndexNameArgs): string {
  const baseName = `${tableName}_${namespace}`;
  return (
    scope?.reduce<string>((acc, scopeKey) => {
      if (!scopeValues)
        throw new Error(
          `Scope values are required for table: ${tableName} and namespace: ${namespace}`,
        );
      const scopeValue = scopeValues[scopeKey];
      acc = `${acc}_${scopeValue}`;
      return acc;
    }, baseName) ?? baseName
  );
}

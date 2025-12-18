import type {
  DocumentByName,
  GenericDataModel,
  TableNamesInDataModel,
} from "convex/server";

export type DocFor<
  DataModel extends GenericDataModel,
  T extends TableNamesInDataModel<DataModel>,
> = DocumentByName<DataModel, T>;

export type ScopeKeysFor<
  TSchema,
  TTable extends string,
  TNamespace extends string,
> = TTable extends keyof TSchema
  ? TNamespace extends keyof TSchema[TTable]
    ? TSchema[TTable][TNamespace] extends { scope: readonly (infer F)[] }
      ? F & string
      : never
    : never
  : never;

export type ScopeValuesExactFor<
  DM extends GenericDataModel,
  TSchema,
  TTable extends string,
  TNamespace extends string,
> = {
  [K in ScopeKeysFor<TSchema, TTable, TNamespace>]-?: DocFor<
    DM,
    Extract<TTable, TableNamesInDataModel<DM>>
  >[K];
};

export type TableField<
  DataModel extends GenericDataModel,
  TableName extends TableNamesInDataModel<DataModel>,
> = Exclude<
  keyof DocumentByName<DataModel, TableName> & string,
  "_id" | "_creationTime"
>;

export type SchemaFor<DataModel extends GenericDataModel> = Partial<{
  [TableName in TableNamesInDataModel<DataModel>]: Record<
    string,
    {
      primaryKey?: TableField<DataModel, TableName>;
      scope?: readonly TableField<DataModel, TableName>[];
      query?: {
        searchableAttributes: readonly TableField<DataModel, TableName>[];
        urlKey?: string;
      };
      displayedAttributes?: readonly TableField<DataModel, TableName>[];
      sortableAttributes?: readonly TableField<DataModel, TableName>[];
      filters?: readonly {
        kind: "refinementList" | "hierarchicalMenu" | "menu";
        attribute: TableField<DataModel, TableName>;
        urlKey?: string;
      }[];
      rankingRules?: readonly (
        | "_words"
        | "_typo"
        | "_proximity"
        | "_attribute"
        | "_sort"
        | "_exactness"
        | `${TableField<DataModel, TableName>}:asc`
        | `${TableField<DataModel, TableName>}:desc`
      )[];
    }
  >;
}>;

type SchemaProp =
  | "scope"
  | "query"
  | "filters"
  | "sortableAttributes"
  | "displayedAttributes"
  | "rankingRules";

export const SCHEMA_PROPS: readonly SchemaProp[] = [
  "scope",
  "query",
  "filters",
  "sortableAttributes",
  "displayedAttributes",
  "rankingRules",
] as const;

export type NamespacesWithScope<TSchema, TTable extends keyof TSchema> = {
  [K in keyof TSchema[TTable] & string]: TSchema[TTable][K] extends {
    scope: infer S;
  }
    ? undefined extends S
      ? never
      : K
    : never;
}[keyof TSchema[TTable] & string];

export type NamespacesWithoutScope<
  TSchema,
  TTable extends keyof TSchema,
> = Exclude<
  keyof TSchema[TTable] & string,
  NamespacesWithScope<TSchema, TTable>
>;

export type DisplayedAttributesFor<
  TSchema,
  TTable extends keyof TSchema,
  TNamespace extends keyof TSchema[TTable],
> = NonNullable<TSchema[TTable]>[TNamespace] extends {
  displayedAttributes: readonly (infer A)[];
}
  ? A & string
  : never;

export type HitDocumentType<
  DataModel extends GenericDataModel,
  TSchema extends SchemaFor<DataModel>,
  TableName extends keyof TSchema & TableNamesInDataModel<DataModel>,
  Namespace extends keyof TSchema[TableName] & string,
> = NonNullable<TSchema[TableName]>[Namespace] extends {
  displayedAttributes: readonly (infer A)[];
}
  ? Pick<
      DocumentByName<DataModel, TableName>,
      A & keyof DocumentByName<DataModel, TableName>
    >
  : DocumentByName<DataModel, TableName>;

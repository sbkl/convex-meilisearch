"use client";

import {
  InstantSearchNext,
  createInstantSearchNextInstance,
} from "react-instantsearch-nextjs";
import type { GenericDataModel } from "convex/server";
import {
  createCoreSearchProviderFactory,
  type SearchProviderFactoryProps,
  type QueryStateUpdate,
} from "../search-provider-core";
import type { SchemaFor } from "../../types/client";

const instantSearchInstance = createInstantSearchNextInstance();

export type { QueryStateUpdate };

export function createNextSearchProviderFactory<
  DataModel extends GenericDataModel,
  const TSchema extends SchemaFor<DataModel>,
>() {
  return function <
    const TableName extends keyof TSchema & string,
    const Namespace extends keyof TSchema[TableName] & string,
  >(
    props: Omit<
      SearchProviderFactoryProps<DataModel, TSchema, TableName, Namespace>,
      "InstantSearchComponent" | "instantSearchProps" | "useQueryStatesOptions"
    >,
  ) {
    return createCoreSearchProviderFactory<
      DataModel,
      TSchema,
      TableName,
      Namespace
    >({
      ...props,
      InstantSearchComponent: InstantSearchNext,
      instantSearchProps: {
        instance: instantSearchInstance,
      },
      useQueryStatesOptions: {
        history: "replace",
        shallow: false,
      },
    });
  };
}

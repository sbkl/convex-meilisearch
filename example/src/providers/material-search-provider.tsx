"use client";

import { createSearchProviderFactory } from "@sbkl/convex-meilisearch/providers/react";
import { DataModel, Id } from "../../convex/_generated/dataModel";
import { searchSchema } from "../../search";

export const {
  SearchProvider,
  useInfiniteHits,
  useHierarchicalMenu,
  useRefinementList,
  useClearAll,
  useClearCache,
  useSearch,
  useMenu,
} = createSearchProviderFactory<DataModel, typeof searchSchema>()({
  schema: searchSchema,
  tableName: "materials",
  namespace: "byOrganisationId",
});

export function MaterialSearchProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SearchProvider
      scope={{
        organisationId:
          "j9733052cetx4wexbns6k9pkdx7xdc2x" as Id<"organisations">,
      }}
      initialSortBy="inventory:desc"
    >
      {children}
    </SearchProvider>
  );
}

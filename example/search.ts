import type { SchemaFor } from "@sbkl/convex-meilisearch/types";
import type { DataModel } from "./convex/_generated/dataModel";

export const searchSchema = {
  materials: {
    byOrganisationId: {
      scope: ["organisationId"],
      query: {
        searchableAttributes: ["identifier", "description"],
        urlKey: "q",
      },
      filters: [
        {
          attribute: "productHierarchy",
          kind: "hierarchicalMenu",
          urlKey: "category",
        },
        {
          attribute: "team",
          kind: "refinementList",
          urlKey: "team",
        },
        {
          attribute: "sport",
          kind: "menu",
          urlKey: "sport",
        },
      ],
      sortableAttributes: ["inventory"],
      displayedAttributes: [
        "identifier",
        "description",
        "inventory",
        "articleCount",
        "productHierarchy",
        "team",
        "sport",
      ],
    },
  },
} as const satisfies SchemaFor<DataModel>;

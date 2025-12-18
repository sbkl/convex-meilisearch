import { v } from "convex/values";
import { internalAction } from "../../_generated/server";
import { paginationOptsValidator, PaginationResult } from "convex/server";
import { internal } from "../../_generated/api";
import { Doc, TableNames } from "../../_generated/dataModel";
import { EnqueuedTask } from "meilisearch";
import { search } from "../../search";

export const addDocuments = internalAction({
  args: {
    organisationId: v.id("organisations"),
    paginationOpts: paginationOptsValidator,
  },
  async handler(
    ctx,
    { organisationId, paginationOpts },
  ): Promise<{
    result: PaginationResult<Doc<TableNames>>;
    response: EnqueuedTask;
  }> {
    const result = await ctx.runQuery(
      internal.materials.internal.query.paginatedList,
      {
        paginationOpts,
        organisationId,
      },
    );

    const response = await search.addDocuments(
      ctx,
      "materials",
      "byOrganisationId",
      {
        organisationId,
      },
      result.page,
    );

    return {
      result,
      response,
    };
  },
});

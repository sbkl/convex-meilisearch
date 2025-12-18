import { v } from "convex/values";
import { internalQuery } from "../../_generated/server";
import { paginationOptsValidator } from "convex/server";

export const paginatedList = internalQuery({
  args: {
    organisationId: v.id("organisations"),
    paginationOpts: paginationOptsValidator,
  },
  async handler(ctx, { paginationOpts, organisationId }) {
    return await ctx.db
      .query("materials")
      .withIndex("scope", (q) => q.eq("organisationId", organisationId))
      .paginate(paginationOpts);
  },
});

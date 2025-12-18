import { paginationOptsValidator } from "convex/server";
import { internalQuery } from "../../_generated/server";

export const paginatedList = internalQuery({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { paginationOpts }) => {
    return await ctx.db.query("inventory").paginate(paginationOpts);
  },
});

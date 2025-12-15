import { zodToConvex } from "convex-helpers/server/zod4";
import { internalMutation } from "../../_generated/server";
import { globalSchema } from "../../../schemas/globals";

export const createOrUpdate = internalMutation({
  args: {
    searchSchema: zodToConvex(globalSchema).fields.searchSchema,
  },
  async handler(ctx, args) {
    const existing = await ctx.db.query("globals").first();
    if (existing) {
      // check if the search schema is the same
      await ctx.db.patch(existing._id, {
        searchSchema: args.searchSchema,
      });
    } else {
      await ctx.db.insert("globals", {
        searchSchema: args.searchSchema,
      });
    }
  },
});

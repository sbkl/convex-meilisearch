import { zodToConvex } from "convex-helpers/server/zod4";
import { globalSchema } from "../../schemas/globals";
import { internal } from "../_generated/api";
import { action } from "../_generated/server";

export const syncSearchSchema = action({
  args: {
    searchSchema: zodToConvex(globalSchema).fields.searchSchema,
  },
  async handler(ctx, args) {
    await ctx.runMutation(internal.globals.internal.mutation.createOrUpdate, {
      searchSchema: args.searchSchema,
    });
    return "success";
  },
});

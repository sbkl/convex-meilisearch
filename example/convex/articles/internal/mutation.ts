import { zodToConvex } from "convex-helpers/server/zod4";
import { Id } from "../../_generated/dataModel";
import { internalMutation } from "../../_generated/server";
import { articleUploadSchema } from "../../schemas/articles";
import { v } from "convex/values";

export const upsertArticleBatch = internalMutation({
  args: {
    organisationId: v.id("organisations"),
    articles: zodToConvex(articleUploadSchema),
  },
  async handler(ctx, { articles, organisationId }) {
    const returnedArticles: {
      _id: Id<"articles">;
      identifier: string;
    }[] = [];

    for (const article of articles) {
      const existingArticle = await ctx.db
        .query("articles")
        .withIndex("identifier", (q) => q.eq("identifier", article.identifier))
        .first();
      if (existingArticle) {
        await ctx.db.patch(existingArticle._id, article);
        returnedArticles.push({
          _id: existingArticle._id,
          identifier: existingArticle.identifier,
        });
      } else {
        const articleId = await ctx.db.insert("articles", {
          ...article,
          organisationId,
        });
        returnedArticles.push({
          _id: articleId,
          identifier: article.identifier,
        });
      }
    }
    return returnedArticles;
  },
});

export const massDeleteArticles = internalMutation({
  args: {
    articles: v.array(
      v.object({ _id: v.id("articles"), identifier: v.string() }),
    ),
  },
  async handler(ctx, { articles }) {
    for (const { _id, identifier } of articles) {
      await ctx.db.delete(_id);
      const inventoryItems = await ctx.db
        .query("inventory")
        .withIndex("articleIdentifier", (q) =>
          q.eq("articleIdentifier", identifier),
        )
        .collect();
      for (const { _id } of inventoryItems) {
        await ctx.db.delete(_id);
      }
    }
  },
});

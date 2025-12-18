import { Migrations } from "@convex-dev/migrations";
import { DataModel } from "../../_generated/dataModel";
import { components, internal } from "../../_generated/api";
import { internalAction } from "../../_generated/server";

export const materialMigration = new Migrations<DataModel>(
  components.migrationMaterialInventoryField,
);

export const runMigration = materialMigration.define({
  table: "materials",
  migrateOne: async (ctx, doc) => {
    // const inventoryItems = await ctx.db
    //   .query("inventory")
    //   .withIndex("materialIdentifier", (q) =>
    //     q.eq("materialIdentifier", doc.identifier),
    //   )
    //   .collect();
    // const inventory = inventoryItems.reduce((acc, item) => acc + item.units, 0);
    const articleCount = (
      await ctx.db
        .query("articles")
        .withIndex("materialIdentifier", (q) =>
          q.eq("materialIdentifier", doc.identifier),
        )
        .collect()
    ).length;
    await ctx.db.patch(doc._id, { articleCount });
    return doc;
  },
});

export const migrateMaterials = internalAction({
  args: {},
  async handler(ctx) {
    await materialMigration.runOne(
      ctx,
      internal.materials.internal.migrations.runMigration,
      {
        cursor: null,
      },
    );
  },
});

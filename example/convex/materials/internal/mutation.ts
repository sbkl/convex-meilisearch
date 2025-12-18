import { v } from "convex/values";

import { zodToConvex } from "convex-helpers/server/zod4";
import { internalMutation } from "../../_generated/server";
import { materialUploadSchema } from "../../schemas/materials";
import { Id } from "../../_generated/dataModel";
import { addMaterialDocumentsWorkflow } from "./workflow";
import { internal } from "../../_generated/api";
import { paginationOptsValidator } from "convex/server";

export const upsertMaterialBatch = internalMutation({
  args: {
    organisationId: v.id("organisations"),
    materials: zodToConvex(materialUploadSchema),
  },
  async handler(ctx, { materials, organisationId }) {
    const returnedMaterials: {
      _id: Id<"materials">;
      identifier: string;
    }[] = [];

    for (const material of materials) {
      const existingMaterial = await ctx.db
        .query("materials")
        .withIndex("organisationId_identifier", (q) =>
          q
            .eq("organisationId", organisationId)
            .eq("identifier", material.identifier),
        )
        .first();
      if (existingMaterial) {
        await ctx.db.patch(existingMaterial._id, material);
        returnedMaterials.push({
          _id: existingMaterial._id,
          identifier: existingMaterial.identifier,
        });
      } else {
        const materialId = await ctx.db.insert("materials", {
          ...material,
          organisationId,
        });
        returnedMaterials.push({
          _id: materialId,
          identifier: material.identifier,
        });
      }
    }
    return returnedMaterials;
  },
});

export const massDeleteMaterials = internalMutation({
  args: {
    materialIds: v.array(v.id("materials")),
  },
  async handler(ctx, { materialIds }) {
    for (const materialId of materialIds) {
      await ctx.db.delete(materialId);
    }
  },
});

export const runAddMaterialDocumentsWorkflow = internalMutation({
  args: {
    paginationOpts: paginationOptsValidator,
    organisationId: v.id("organisations"),
  },
  async handler(ctx, { paginationOpts, organisationId }): Promise<string> {
    const workflowId = await addMaterialDocumentsWorkflow.start(
      ctx,
      internal.materials.internal.workflow.runAddMaterialDocuments,
      {
        paginationOpts,
        organisationId,
      },
    );

    return workflowId;
  },
});

// export const updateDescription = internalMutation({
//   args: {
//     organisationId: v.id("organisations"),
//     identifier: v.string(),
//     description: v.string(),
//   },
//   async handler(ctx, { identifier, description, organisationId }) {
//     const index = await ctx.db
//       .query("indexes")
//       .withIndex("organisationId_tableName", (q) =>
//         q.eq("organisationId", organisationId).eq("tableName", "materials"),
//       )
//       .first();

//     if (!index) throw new ConvexError("Index not found");

//     let material = await ctx.db
//       .query("materials")
//       .withIndex("organisationId_identifier", (q) =>
//         q.eq("organisationId", organisationId).eq("identifier", identifier),
//       )
//       .first();

//     if (!material) {
//       throw new Error("Material not found");
//     }
//     await ctx.db.patch(material._id, { description });

//     material = await ctx.db
//       .query("materials")
//       .withIndex("organisationId_identifier", (q) =>
//         q.eq("organisationId", organisationId).eq("identifier", identifier),
//       )
//       .first();

//     if (!material) {
//       throw new Error("Material not found");
//     }

//     return { material, indexName: index.name };
//   },
// });

export const updateOrgId = internalMutation({
  args: {
    organisationId: v.id("organisations"),
    take: v.number(),
  },
  async handler(ctx, { organisationId, take }) {
    const materials = await ctx.db
      .query("materials")
      .filter((q) => q.neq(q.field("organisationId"), organisationId))
      .take(take);

    for (const material of materials) {
      await ctx.db.patch(material._id, { organisationId });
    }

    return "success";
  },
});

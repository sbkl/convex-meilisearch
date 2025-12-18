"use node";

import { internal } from "../../_generated/api";
import { parseDataWithHeaders } from "../../excel";
import { chunk } from "../../utils";
import {
  inventoryMaterialUploadSchema,
  inventoryUploadSchema,
} from "../../schemas/inventory";

import { PaginationOptions, paginationOptsValidator } from "convex/server";
import z from "zod";
import { ActionCtx, internalAction } from "../../_generated/server";
import { Doc, Id } from "../../_generated/dataModel";
import { v } from "convex/values";
import { materialUploadSchema } from "../../schemas/materials";
import { articleUploadSchema } from "../../schemas/articles";

async function fetchInventoryItems(
  ctx: ActionCtx,
  paginationOpts: PaginationOptions,
) {
  const inventoryItems: Doc<"inventory">[] = [];
  const result = await ctx.runQuery(
    internal.inventory.internal.query.paginatedList,
    {
      paginationOpts,
    },
  );
  inventoryItems.push(...result.page);
  if (!result.isDone) {
    inventoryItems.push(
      ...(await fetchInventoryItems(ctx, {
        ...paginationOpts,
        cursor: result.continueCursor,
      })),
    );
  }
  return inventoryItems;
}

export const uploadInventory = internalAction({
  args: {
    organisationId: v.id("organisations"),
    storageId: v.id("_storage"),
    indexCursor: v.union(v.number(), v.null()),
    by: v.number(),
  },
  async handler(
    ctx,
    { storageId, indexCursor, by, organisationId },
  ): Promise<{
    isDone: boolean;
    continueIndexCursor: number | null;
    progress: number;
  }> {
    const rawInventoryItems = await parseDataWithHeaders(
      ctx,
      {
        storageId,
        worksheetIndex: 0,
      },
      inventoryUploadSchema,
      {
        article: "articleIdentifier",
        material: "materialIdentifier",
        description: "description",
        units: "units",
        productHierarchyLevel1: "hierarchyLevel1",
        productHierarchyLevel2: "hierarchyLevel2",
        productHierarchyLevel3: "hierarchyLevel3",
        sport: "sport",
        team: "team",
        size: "size",
      },
    );

    // Start from the next index after the last processed one
    const startIndex = indexCursor === null ? 0 : indexCursor + 1;

    const slicedInventoryUploadRows = rawInventoryItems.slice(
      startIndex,
      startIndex + by,
    );

    const materialUploadRows = slicedInventoryUploadRows.reduce<
      z.infer<typeof materialUploadSchema>
    >((carry, item) => {
      const existingMaterial = carry.find(
        (m) => m.identifier === item.materialIdentifier,
      );
      if (!existingMaterial) {
        carry.push({
          identifier: item.materialIdentifier,
          description: item.description,
          productHierarchy: {
            lvl0: item.hierarchyLevel1,
            lvl1: `${item.hierarchyLevel1} > ${item.hierarchyLevel2}`,
            lvl2: `${item.hierarchyLevel1} > ${item.hierarchyLevel2} > ${item.hierarchyLevel3}`,
          },
          sport: item.sport,
          team: item.team,
        });
      }
      return carry;
    }, []);

    const materialUploadBatches = chunk(materialUploadRows, { chunkSize: 100 });

    const returnedMaterials: {
      _id: Id<"materials">;
      identifier: string;
    }[] = [];

    for (const batch of materialUploadBatches) {
      returnedMaterials.push(
        ...(await ctx.runMutation(
          internal.materials.internal.mutation.upsertMaterialBatch,
          {
            materials: batch,
            organisationId,
          },
        )),
      );
    }

    console.log(`Materials uploaded: ${returnedMaterials.length}`);

    const articleUploadRows = slicedInventoryUploadRows.reduce<
      z.infer<typeof articleUploadSchema>
    >((carry, item) => {
      const existingArticle = carry.find(
        (a) => a.identifier === item.articleIdentifier,
      );
      const material = returnedMaterials.find(
        (m) => m.identifier === item.materialIdentifier,
      );
      if (!material) return carry;

      if (!existingArticle && material) {
        carry.push({
          identifier: item.articleIdentifier,
          materialId: material._id,
          materialIdentifier: item.materialIdentifier,
          size: item.size,
        });
      }
      return carry;
    }, []);

    const returnedArticles: {
      _id: Id<"articles">;
      identifier: string;
    }[] = [];

    const articleUploadBatches = chunk(articleUploadRows, { chunkSize: 100 });

    for (const batch of articleUploadBatches) {
      returnedArticles.push(
        ...(await ctx.runMutation(
          internal.articles.internal.mutation.upsertArticleBatch,
          {
            articles: batch,
            organisationId,
          },
        )),
      );
    }

    console.log(`Articles uploaded: ${returnedArticles.length}`);

    const inventoryUploadRows = slicedInventoryUploadRows.reduce<
      z.infer<typeof inventoryMaterialUploadSchema>
    >((carry, item) => {
      const material = returnedMaterials.find(
        (m) => m.identifier === item.materialIdentifier,
      );
      const article = returnedArticles.find(
        (a) => a.identifier === item.articleIdentifier,
      );
      if (!material || !article) return carry;

      carry.push({
        materialId: material._id,
        articleId: article._id,
        materialIdentifier: material.identifier,
        articleIdentifier: article.identifier,
        size: item.size,
        units: item.units,
      });
      return carry;
    }, []);

    const inventoryUploadBatches = chunk(inventoryUploadRows, {
      chunkSize: 100,
    });

    for (const batch of inventoryUploadBatches) {
      await ctx.runMutation(
        internal.inventory.internal.mutation.upsertInventoryBatch,
        {
          inventoryBatch: batch,
          organisationId,
        },
      );
    }

    console.log(`Inventory uploaded: ${inventoryUploadRows.length}`);
    // Calculate the new cursor (index of the last material group processed)
    const lastProcessedIndex =
      startIndex + slicedInventoryUploadRows.length - 1;

    // Check if we've processed all material groups
    const isDone = lastProcessedIndex >= rawInventoryItems.length - 1;

    // progress in %
    const progress = Math.round(
      ((lastProcessedIndex + 1) / rawInventoryItems.length) * 100,
    );
    console.log(`Progress: ${progress}%`);
    return {
      isDone,
      continueIndexCursor: isDone ? null : lastProcessedIndex,
      progress,
    };
  },
});

export const deleteManyInventoryItems = internalAction({
  args: {
    paginationOpts: paginationOptsValidator,
  },
  async handler(ctx, { paginationOpts }) {
    const inventoryItems = await fetchInventoryItems(ctx, paginationOpts);

    const batches = chunk(inventoryItems, { chunkSize: 500 });

    for (const batch of batches) {
      await ctx.runMutation(
        internal.inventory.internal.mutation.massDeleteInventoryItems,
        {
          inventoryItemIds: batch.map((item) => item._id),
        },
      );
    }

    return "success";
  },
});

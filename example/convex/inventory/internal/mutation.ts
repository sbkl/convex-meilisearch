import { zodToConvex } from "convex-helpers/server/zod4";

import { WorkflowId } from "@convex-dev/workflow";
import { internalMutation } from "../../_generated/server";
import { v } from "convex/values";
import { inventoryMaterialUploadSchema } from "../../schemas/inventory";
import { internal } from "../../_generated/api";
import { inventoryUploadWorkflow } from "./workflow";

export const upsertInventoryBatch = internalMutation({
  args: {
    organisationId: v.id("organisations"),
    inventoryBatch: zodToConvex(inventoryMaterialUploadSchema),
  },
  async handler(ctx, { inventoryBatch, organisationId }) {
    for (const inventoryItem of inventoryBatch) {
      const existingInventoryItem = await ctx.db
        .query("inventory")
        .withIndex("articleIdentifier", (q) =>
          q.eq("articleIdentifier", inventoryItem.articleIdentifier),
        )
        .first();
      if (existingInventoryItem) {
        await ctx.db.patch(existingInventoryItem._id, inventoryItem);
      } else {
        await ctx.db.insert("inventory", {
          ...inventoryItem,
          organisationId,
        });
      }
    }
  },
});

export const runInventoryUploadWorkflow = internalMutation({
  args: {
    storageId: v.id("_storage"),
    indexCursor: v.union(v.number(), v.null()),
    by: v.number(),
    organisationId: v.id("organisations"),
  },
  async handler(
    ctx,
    { storageId, indexCursor, by, organisationId },
  ): Promise<string> {
    const workflowId = await inventoryUploadWorkflow.start(
      ctx,
      internal.inventory.internal.workflow.runInventoryUpload,
      {
        storageId,
        indexCursor,
        by,
        organisationId,
      },
    );

    return workflowId;
  },
});

export const cancelInventoryUploadWorkflow = internalMutation({
  args: {
    workflowId: v.id("workflow"),
  },
  async handler(ctx, { workflowId }) {
    await inventoryUploadWorkflow.cancel(
      ctx,
      workflowId as unknown as WorkflowId,
    );
  },
});

export const massDeleteInventoryItems = internalMutation({
  args: {
    inventoryItemIds: v.array(v.id("inventory")),
  },
  async handler(ctx, { inventoryItemIds }) {
    for (const inventoryItemId of inventoryItemIds) {
      await ctx.db.delete(inventoryItemId);
    }
  },
});

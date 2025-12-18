import { WorkflowManager } from "@convex-dev/workflow";

import { v } from "convex/values";

import { components, internal } from "../../_generated/api";
import { Id } from "../../_generated/dataModel";
import { WorkflowStep } from "../../types";

export const inventoryUploadWorkflow = new WorkflowManager(
  components.workflowInventoryUpload,
  {
    workpoolOptions: {
      maxParallelism: 50,
    },
  },
);

async function runUploadInventoryAction(
  step: WorkflowStep,
  {
    storageId,
    indexCursor,
    by,
    organisationId,
  }: {
    storageId: Id<"_storage">;
    indexCursor: number | null;
    by: number;
    organisationId: Id<"organisations">;
  },
) {
  const { isDone, continueIndexCursor } = await step.runAction(
    internal.inventory.internal.action.uploadInventory,
    {
      storageId,
      indexCursor,
      by,
      organisationId,
    },
  );
  if (!isDone) {
    await runUploadInventoryAction(step, {
      storageId,
      indexCursor: continueIndexCursor,
      by,
      organisationId,
    });
  }
}

export const runInventoryUpload = inventoryUploadWorkflow.define({
  args: {
    storageId: v.id("_storage"),
    indexCursor: v.union(v.number(), v.null()),
    by: v.number(),
    organisationId: v.id("organisations"),
  },
  async handler(step, { storageId, indexCursor, by, organisationId }) {
    await runUploadInventoryAction(step, {
      storageId,
      indexCursor,
      by,
      organisationId,
    });
  },
});

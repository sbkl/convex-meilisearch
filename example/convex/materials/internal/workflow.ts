import { WorkflowManager } from "@convex-dev/workflow";
import { components, internal } from "../../_generated/api";
import { v } from "convex/values";
import { WorkflowStep } from "../../types";
import { Id } from "../../_generated/dataModel";
import { PaginationOptions, paginationOptsValidator } from "convex/server";

export const addMaterialDocumentsWorkflow = new WorkflowManager(
  components.workflowAddMaterialDocuments,
  {
    workpoolOptions: {
      maxParallelism: 50,
    },
  },
);

async function runAddMaterialDocumentsAction(
  step: WorkflowStep,
  {
    paginationOpts,
    organisationId,
  }: {
    paginationOpts: PaginationOptions;
    organisationId: Id<"organisations">;
  },
) {
  const { result } = await step.runAction(
    internal.materials.internal.action.addDocuments,
    {
      paginationOpts,
      organisationId,
    },
  );
  if (!result.isDone) {
    await runAddMaterialDocumentsAction(step, {
      paginationOpts: {
        ...paginationOpts,
        cursor: result.continueCursor,
      },
      organisationId,
    });
  }
}

export const runAddMaterialDocuments = addMaterialDocumentsWorkflow.define({
  args: {
    paginationOpts: paginationOptsValidator,
    organisationId: v.id("organisations"),
  },
  async handler(step, { paginationOpts, organisationId }) {
    await runAddMaterialDocumentsAction(step, {
      paginationOpts,
      organisationId,
    });
  },
});

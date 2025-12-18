import { defineApp } from "convex/server";
import convexMeilisearch from "@sbkl/convex-meilisearch/convex.config.js";
import workflow from "@convex-dev/workflow/convex.config";
import migrations from "@convex-dev/migrations/convex.config";

const app = defineApp();
app.use(convexMeilisearch);

app.use(workflow, {
  name: "workflowInventoryUpload",
});

app.use(workflow, {
  name: "workflowAddMaterialDocuments",
});

app.use(migrations, {
  name: "migrationMaterialInventoryField",
});

export default app;

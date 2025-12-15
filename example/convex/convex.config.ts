import { defineApp } from "convex/server";
import convexMeilisearch from "@sbkl/convex-meilisearch/convex.config.js";

const app = defineApp();
app.use(convexMeilisearch);

export default app;

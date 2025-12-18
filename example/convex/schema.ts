import { defineSchema } from "convex/server";
import { Materials } from "./materials/table";
import { Organisations } from "./organisations/table";
import { Inventory } from "./inventory/table";
import { Articles } from "./articles/table";

export default defineSchema({
  organisations: Organisations.table.index("scope", ["name"]),
  materials: Materials.table
    .index("scope", ["organisationId"])
    .index("organisationId_identifier", ["organisationId", "identifier"]),
  articles: Articles.table
    .index("materialIdentifier", ["materialIdentifier"])
    .index("identifier", ["identifier"]),
  inventory: Inventory.table
    .index("articleIdentifier", ["articleIdentifier"])
    .index("materialIdentifier", ["materialIdentifier"]),
});

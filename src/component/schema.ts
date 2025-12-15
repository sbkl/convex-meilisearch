import { defineSchema } from "convex/server";
import { Globals } from "./globals/table";
import { Indexes } from "./indexes/table";

export default defineSchema({
  globals: Globals.table,
  indexes: Indexes.table.index("name", ["name"]),
});

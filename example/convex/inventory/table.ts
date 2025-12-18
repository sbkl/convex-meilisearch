import { Table } from "convex-helpers/server";
import { zodToConvex } from "convex-helpers/server/zod4";
import { inventorySchema } from "../schemas/inventory";

export const Inventory = Table(
  "inventory",
  zodToConvex(inventorySchema).fields,
);

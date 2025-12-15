import { Table } from "convex-helpers/server";
import { zodToConvex } from "convex-helpers/server/zod4";
import { globalSchema } from "../../schemas/globals";

export const Globals = Table("globals", zodToConvex(globalSchema).fields);

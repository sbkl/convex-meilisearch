import { articleSchema } from "../schemas/articles";
import { Table } from "convex-helpers/server";
import { zodToConvex } from "convex-helpers/server/zod4";

export const Articles = Table("articles", zodToConvex(articleSchema).fields);

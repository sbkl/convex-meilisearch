"use node";

import z from "zod";
import { Id } from "./_generated/dataModel";
import { ActionCtx } from "./_generated/server";
import * as XLSX from "xlsx";

export async function openExcelWorkbook(
  ctx: ActionCtx,
  storageId: Id<"_storage">,
) {
  const file = await ctx.storage.get(storageId);
  if (!file) {
    return null;
  }

  const workbook = XLSX.read(await file.arrayBuffer(), { type: "buffer" });
  return workbook;
}

export function getRawData(worksheet: XLSX.WorkSheet) {
  return XLSX.utils.sheet_to_json(worksheet, {
    // header: 1, // Ensure the first row is used as headers
    blankrows: false, // Ensure blank rows are not included
    raw: true,
    defval: null, // Ensure all values are null if empty
  }) as Record<string, string | number | null>[];
}

export async function parseDataWithHeaders<
  TSchema extends z.ZodObject,
  OriginalFieldName extends string,
  FieldName extends keyof TSchema["shape"],
>(
  ctx: ActionCtx,
  {
    storageId,
    worksheetIndex,
    worksheetName,
  }: {
    storageId: Id<"_storage">;
    worksheetName?: string;
    worksheetIndex?: number;
  },
  schema: TSchema,
  headers?: Record<OriginalFieldName, FieldName>,
  options?: {
    transformers?: Partial<
      Record<
        OriginalFieldName,
        (
          values: Record<OriginalFieldName, string | number | null>,
        ) => string | number | null
      >
    >;
  },
): Promise<z.core.output<TSchema>[]> {
  const workbook = await openExcelWorkbook(ctx, storageId);

  if (!workbook) {
    throw new Error("File not found");
  }

  const targetSheetName =
    typeof worksheetIndex === "number"
      ? workbook.SheetNames[worksheetIndex]
      : (worksheetName ?? workbook.SheetNames[0]);

  if (!targetSheetName) {
    throw new Error("No sheets found in workbook");
  }

  const worksheet = workbook.Sheets[targetSheetName];

  if (!worksheet) {
    throw new Error("Sheet not found");
  }

  const rowsWithStringValues = z
    .array(z.array(z.coerce.string().nullable()))
    .parse(
      XLSX.utils.sheet_to_json(worksheet, {
        header: 1, // Ensure the first row is used as headers
        blankrows: false, // Ensure blank rows are not included
        raw: true, // Ensure all values are strings
        defval: null, // Ensure all values are null if empty
      }),
    );

  const worksheetHeaders = rowsWithStringValues
    .shift()
    ?.filter((header) =>
      !headers
        ? true
        : Object.keys(headers).includes(header as OriginalFieldName),
    );

  if (!worksheetHeaders) {
    throw new Error("No headers found in worksheet");
  }

  return z.array(schema).parse(
    rowsWithStringValues.reduce<Record<FieldName, string | number | null>[]>(
      (acc, row) => {
        const record: Record<FieldName, string | number | null> = {} as Record<
          FieldName,
          string | number | null
        >;

        const originalRecord = Array.from(worksheetHeaders.entries()).reduce<
          Record<OriginalFieldName, string | number | null>
        >(
          (carry, [index, originalFieldName]) => {
            carry[originalFieldName as OriginalFieldName] =
              row[index] ?? (null as string | number | null);
            return carry;
          },
          {} as Record<OriginalFieldName, string | number | null>,
        );
        for (const [index, header] of worksheetHeaders.entries()) {
          const originalFieldName = header as OriginalFieldName;
          const fieldName = (
            !headers ? originalFieldName : headers[originalFieldName]
          ) as FieldName;
          const transformedValue =
            options?.transformers?.[originalFieldName]?.(originalRecord) ??
            null;
          const isTypeNumber =
            schema.shape[fieldName as keyof typeof schema.shape]?.def.type ===
            "number";

          const value = options?.transformers?.[originalFieldName]
            ? transformedValue
            : ((row[index] ?? null) as string | null);

          record[fieldName] =
            isTypeNumber && !isNaN(Number(value)) ? Number(value) : value;
        }
        acc.push(record);
        return acc;
      },
      [],
    ),
  );
}

export async function saveExcelFile(
  ctx: ActionCtx,
  data: Record<string, any>[],
  worksheetName: string,
) {
  // Create Excel workbook
  const workbook = XLSX.utils.book_new();
  // Create worksheet from data

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, worksheetName);

  // Write to buffer
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  // Store the file
  const storageId = await ctx.storage.store(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
  );

  return storageId;
}

export async function saveCsvFile(
  ctx: ActionCtx,
  data: Record<string, any>[],
  _worksheetName: string,
) {
  // Create worksheet from data
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Convert to CSV
  const csv = XLSX.utils.sheet_to_csv(worksheet);

  // Store the file with text/csv MIME type (more LLM-compatible)
  const storageId = await ctx.storage.store(
    new Blob([csv], {
      type: "text/csv",
    }),
  );

  return storageId;
}

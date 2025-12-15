import * as React from "react";

import z from "zod";
import { instantMeiliSearch } from "@meilisearch/instant-meilisearch";
import { InstantSearch } from "react-instantsearch";
import type { searchOptionsSchema } from "../schemas/meilisearch";

type InstantSearchProps = React.ComponentProps<typeof InstantSearch>;
type SearchClient = NonNullable<InstantSearchProps["searchClient"]>;

/**
 * Gets an environment variable value, checking both process.env (Node.js) and import.meta.env (Vite)
 * In Vite, also checks for VITE_ prefixed versions of the key
 */
function getEnv(key: string): string | undefined {
  // Check for Node.js environment
  if (typeof process !== "undefined" && process.env) {
    return process.env[key];
  }
  // Check for Vite environment
  if (typeof import.meta !== "undefined" && import.meta.env) {
    // In Vite, try both the original key and VITE_ prefixed version
    return import.meta.env[key] ?? import.meta.env[`VITE_${key}`];
  }
  return undefined;
}

type ConfigRequirement = {
  envKey: string;
  configValue: string | undefined;
  configKey: string;
};

/**
 * Validates multiple required configurations and throws a single grouped error if any are missing
 */
function validateRequiredConfigs(
  provider: string,
  requirements: ConfigRequirement[],
): Record<string, string> {
  const isVite = typeof import.meta !== "undefined" && import.meta.env;
  const missing: Array<{ configKey: string; envVarName: string }> = [];
  const values: Record<string, string> = {};

  // First pass: collect missing configs
  for (const req of requirements) {
    const envValue = getEnv(req.envKey);
    const value = envValue ?? req.configValue;

    if (!value) {
      const envVarName = isVite ? `VITE_${req.envKey}` : req.envKey;
      missing.push({ configKey: req.configKey, envVarName });
    } else {
      values[req.configKey] = value;
    }
  }

  // If any are missing, throw a comprehensive error
  if (missing.length > 0) {
    const missingList = missing
      .map(
        (m) =>
          `  - ${m.configKey} (env: ${m.envVarName} or config: ${m.configKey})`,
      )
      .join("\n");

    throw new Error(
      `Missing required configuration for ${provider}:\n${missingList}\n\n` +
        `Please provide the missing configuration above.`,
    );
  }

  // Second pass: validate all values with Zod
  const validated: Record<string, string> = {};
  for (const req of requirements) {
    validated[req.configKey] = z.string().parse(values[req.configKey]);
  }

  return validated;
}

export function createSearchClient(
  config?: z.infer<typeof searchOptionsSchema>,
): SearchClient {
  const validated = validateRequiredConfigs("meilisearch", [
    {
      envKey: "MEILISEARCH_HOST",
      configValue: config?.host,
      configKey: "host",
    },
    {
      envKey: "MEILISEARCH_SEARCH_API_KEY",
      configValue: config?.apiKey,
      configKey: "apiKey",
    },
  ]);

  return instantMeiliSearch(validated.host, validated.apiKey).searchClient;
}

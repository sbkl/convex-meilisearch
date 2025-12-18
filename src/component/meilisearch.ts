import { Index, Meilisearch } from "meilisearch";
import type z from "zod";
import type { searchConfigSchema, searchSchema } from "../schemas/meilisearch";

export function getSearchClient({
  apiKey,
  host,
}: z.infer<typeof searchConfigSchema>) {
  return new MeilisearchClient(host, apiKey);
}

class MeilisearchClient {
  private client: Meilisearch;

  constructor(host: string, apiKey: string) {
    this.client = new Meilisearch({ host, apiKey });
  }

  index(indexName: string) {
    return this.client.index(indexName);
  }

  async createIndex(indexName: string, settings: z.infer<typeof searchSchema>) {
    // Create the index with primary key
    await this.client
      .createIndex(indexName, {
        primaryKey: settings.primaryKey ?? "_id",
      })
      .waitTask();

    await this.client
      .index(indexName)
      .updateSettings({
        searchableAttributes: settings.query?.searchableAttributes,
        filterableAttributes: settings.filters?.map(
          (filter) => filter.attribute,
        ),
        sortableAttributes: settings.sortableAttributes,
        rankingRules: settings.rankingRules,
        displayedAttributes: settings.displayedAttributes,
      })
      .waitTask();
    return indexName;
  }

  async deleteIndex(indexName: string) {
    return await this.client.deleteIndex(indexName).waitTask();
  }

  async listIndexes() {
    let offset = 0;
    let limit = 24;

    const indexes: Index[] = [];

    while (true) {
      const response = await this.client.getIndexes({
        limit,
        offset,
      });
      indexes.push(...response.results);
      if (offset + response.results.length >= response.total) {
        break;
      }
      offset += limit;
    }
    return indexes.map((index) => {
      return { name: index.uid };
    });
  }

  async getIndex(indexName: string) {
    return await this.client.getIndex(indexName);
  }

  async addDocuments(indexName: string, documents: any[]) {
    return await this.client.index(indexName).addDocuments(documents);
  }
}

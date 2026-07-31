import { requireConnectorKey } from '../../lib/auth.js';
import { methodGuard, sendNotionError } from '../../lib/http.js';
import { dataSourceId } from '../../lib/config.js';
import { notionPost } from '../../lib/notion.js';
import { normalisePage } from '../../lib/transform.js';

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['POST'])) return;
  if (!requireConnectorKey(request, response)) return;
  const { database, page_size = 20, cursor, property_filters } = request.body || {};
  if (!database) return response.status(400).json({ code: 'invalid_request', message: 'database is required', retryable: false });
  try {
    const body = { page_size: Math.min(page_size, 100), ...(cursor ? { start_cursor: cursor } : {}), ...(property_filters ? { filter: property_filters } : {}) };
    const result = await notionPost(`/data_sources/${dataSourceId(database)}/query`, body);
    response.status(200).json({ results: result.results.map((page) => normalisePage(page, database)), has_more: result.has_more, next_cursor: result.next_cursor || undefined });
  } catch (caught) { sendNotionError(response, caught); }
}


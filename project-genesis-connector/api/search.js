import { requireConnectorKey } from '../lib/auth.js';
import { methodGuard, sendNotionError } from '../lib/http.js';
import { notionPost } from '../lib/notion.js';
import { normalisePage } from '../lib/transform.js';

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['POST'])) return;
  if (!requireConnectorKey(request, response)) return;
  const { query, page_size = 20 } = request.body || {};
  if (!query) return response.status(400).json({ code: 'invalid_request', message: 'query is required', retryable: false });
  try {
    const result = await notionPost('/search', { query, page_size: Math.min(page_size, 100), filter: { property: 'object', value: 'page' } });
    response.status(200).json({ results: result.results.map((page) => normalisePage(page, 'unknown')), has_more: result.has_more, next_cursor: result.next_cursor || undefined });
  } catch (caught) { sendNotionError(response, caught); }
}


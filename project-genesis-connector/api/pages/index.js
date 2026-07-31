import { requireConnectorKey } from '../../lib/auth.js';
import { methodGuard, sendNotionError } from '../../lib/http.js';
import { dataSourceId } from '../../lib/config.js';
import { notionPost } from '../../lib/notion.js';
import { normalisePage, toNotionBlocks, toNotionProperties } from '../../lib/transform.js';

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['POST'])) return;
  if (!requireConnectorKey(request, response)) return;
  const { database, properties, blocks = [] } = request.body || {};
  if (!database || !properties?.title) return response.status(400).json({ code: 'invalid_request', message: 'database and properties.title are required', retryable: false });
  try {
    const page = await notionPost('/pages', { parent: { type: 'data_source_id', data_source_id: dataSourceId(database) }, properties: toNotionProperties(properties), ...(blocks.length ? { children: toNotionBlocks(blocks) } : {}) });
    response.status(201).json({ page: normalisePage(page, database), operation: 'created', audit_id: crypto.randomUUID(), warnings: [] });
  } catch (caught) { sendNotionError(response, caught); }
}


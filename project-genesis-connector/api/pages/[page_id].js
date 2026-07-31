import { requireConnectorKey } from '../../lib/auth.js';
import { methodGuard, sendNotionError } from '../../lib/http.js';
import { notionGet, notionPatch } from '../../lib/notion.js';
import { normalisePage, toNotionProperties } from '../../lib/transform.js';

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['GET', 'PATCH'])) return;
  if (!requireConnectorKey(request, response)) return;
  const pageId = request.query.page_id;
  if (!pageId) return response.status(400).json({ code: 'invalid_request', message: 'page_id is required', retryable: false });
  try {
    if (request.method === 'GET') {
      const page = await notionGet(`/pages/${pageId}`);
      return response.status(200).json(normalisePage(page, 'unknown'));
    }
    const { properties, expected_last_edited_time } = request.body || {};
    if (!properties) return response.status(400).json({ code: 'invalid_request', message: 'properties is required', retryable: false });
    if (expected_last_edited_time) {
      const current = await notionGet(`/pages/${pageId}`);
      if (current.last_edited_time !== expected_last_edited_time) return response.status(409).json({ code: 'revision_conflict', message: 'Page changed since it was last read', retryable: false });
    }
    const page = await notionPatch(`/pages/${pageId}`, { properties: toNotionProperties(properties) });
    return response.status(200).json({ page: normalisePage(page, 'unknown'), operation: 'updated', audit_id: crypto.randomUUID(), warnings: [] });
  } catch (caught) { return sendNotionError(response, caught); }
}


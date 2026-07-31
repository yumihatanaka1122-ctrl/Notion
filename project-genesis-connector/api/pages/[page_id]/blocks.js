import { requireConnectorKey } from '../../../lib/auth.js';
import { methodGuard, sendNotionError } from '../../../lib/http.js';
import { notionPatch } from '../../../lib/notion.js';
import { toNotionBlocks } from '../../../lib/transform.js';

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['POST'])) return;
  if (!requireConnectorKey(request, response)) return;
  const pageId = request.query.page_id;
  const { blocks } = request.body || {};
  if (!pageId || !Array.isArray(blocks) || !blocks.length) return response.status(400).json({ code: 'invalid_request', message: 'page_id and non-empty blocks are required', retryable: false });
  try {
    const result = await notionPatch(`/blocks/${pageId}/children`, { children: toNotionBlocks(blocks) });
    response.status(200).json({ page_id: pageId, appended_count: result.results?.length || blocks.length, block_ids: result.results?.map((block) => block.id) || [], audit_id: crypto.randomUUID() });
  } catch (caught) { sendNotionError(response, caught); }
}


import { requireConnectorKey } from '../../lib/auth.js';
import { methodGuard, sendNotionError } from '../../lib/http.js';
import { dataSourceId, propertyNames } from '../../lib/config.js';
import { notionPost } from '../../lib/notion.js';
import { pageTitle } from '../../lib/transform.js';

function plain(property) {
  if (!property) return undefined;
  if (property.type === 'number') return String(property.number);
  if (property.type === 'select' || property.type === 'status') return property[property.type]?.name;
  if (property.type === 'rich_text') return property.rich_text?.map((item) => item.plain_text).join('');
  return undefined;
}

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['POST'])) return;
  if (!requireConnectorKey(request, response)) return;
  const { database, target_page_id, proposed } = request.body || {};
  if (!database || !proposed) return response.status(400).json({ code: 'invalid_request', message: 'database and proposed are required', retryable: false });
  try {
    const result = await notionPost(`/data_sources/${dataSourceId(database)}/query`, { page_size: 100 });
    const names = propertyNames();
    const candidates = result.results.filter((page) => !target_page_id || page.id === target_page_id).filter((page) => pageTitle(page) === proposed.title);
    const conflicts = [];
    for (const page of candidates) {
      for (const attribute of proposed.attributes || []) {
        const existing = plain(page.properties?.[attribute.key]);
        if (existing !== undefined && String(attribute.value) !== existing) conflicts.push({ page_id: page.id, title: pageTitle(page), attribute: attribute.key, existing_value: existing, proposed_value: String(attribute.value), severity: 'blocking', related_pages_at_risk: [] });
      }
      if (proposed.state === 'Canonical' && plain(page.properties?.[names.state]) === 'Canonical' && page.id !== target_page_id) conflicts.push({ page_id: page.id, title: pageTitle(page), attribute: names.state, existing_value: 'Canonical', proposed_value: 'Canonical', severity: 'blocking', related_pages_at_risk: [] });
    }
    response.status(200).json({ has_conflict: conflicts.length > 0, conflicts, safe_actions: conflicts.length ? ['update_canonical', 'save_as_candidate', 'create_version', 'discard'] : ['update_canonical'], recommended_action: conflicts.length ? 'request_user_choice' : 'proceed' });
  } catch (caught) { sendNotionError(response, caught); }
}


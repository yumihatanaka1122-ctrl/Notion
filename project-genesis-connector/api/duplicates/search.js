import { requireConnectorKey } from '../../lib/auth.js';
import { methodGuard, sendNotionError } from '../../lib/http.js';
import { dataSourceId } from '../../lib/config.js';
import { notionPost } from '../../lib/notion.js';
import { normalisePage, pageTitle, simpleSimilarity } from '../../lib/transform.js';

export default async function handler(request, response) {
  if (!methodGuard(request, response, ['POST'])) return;
  if (!requireConnectorKey(request, response)) return;
  const { database, proposed, threshold = 0.75 } = request.body || {};
  if (!database || !proposed?.title) return response.status(400).json({ code: 'invalid_request', message: 'database and proposed.title are required', retryable: false });
  try {
    const result = await notionPost(`/data_sources/${dataSourceId(database)}/query`, { page_size: 100 });
    const duplicates = result.results.map((page) => {
      const similarity = simpleSimilarity(proposed.title, pageTitle(page));
      return { page: normalisePage(page, database), similarity, same_entity_likelihood: similarity, matching_reasons: similarity === 1 ? ['title_exact_match'] : similarity >= threshold ? ['title_similarity'] : [], differing_attributes: [], recommendation: similarity === 1 ? 'update_existing' : 'create_separate' };
    }).filter((candidate) => candidate.similarity >= threshold).sort((a, b) => b.similarity - a.similarity);
    response.status(200).json({ duplicates, recommended_action: duplicates.length ? 'request_user_choice' : 'create_new', explanation: duplicates.length ? 'Potential duplicate pages were found; do not write until a choice is made.' : 'No probable duplicate was found.' });
  } catch (caught) { sendNotionError(response, caught); }
}


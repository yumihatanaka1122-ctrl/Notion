import { requireConnectorKey } from '../lib/auth.js';
import { methodGuard } from '../lib/http.js';

export default function handler(request, response) {
  if (!methodGuard(request, response, ['GET'])) return;
  if (!requireConnectorKey(request, response)) return;
  response.status(200).json({ status: 'ok', notion_connected: Boolean(process.env.NOTION_API_KEY), checked_at: new Date().toISOString() });
}


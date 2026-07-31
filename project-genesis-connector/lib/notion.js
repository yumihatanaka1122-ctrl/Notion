const NOTION_BASE = 'https://api.notion.com/v1';
const NOTION_VERSION = '2026-03-11';

export async function notion(path, options = {}) {
  if (!process.env.NOTION_API_KEY) {
    throw Object.assign(new Error('NOTION_API_KEY is not configured'), { status: 500, code: 'server_misconfigured' });
  }
  const response = await fetch(`${NOTION_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw Object.assign(new Error(body.message || `Notion returned ${response.status}`), {
      status: response.status, code: body.code || 'notion_error', details: body
    });
  }
  return body;
}

export const notionGet = (path) => notion(path, { method: 'GET' });
export const notionPost = (path, body) => notion(path, { method: 'POST', body: JSON.stringify(body) });
export const notionPatch = (path, body) => notion(path, { method: 'PATCH', body: JSON.stringify(body) });


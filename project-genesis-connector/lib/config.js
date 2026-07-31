const DEFAULT_PROPERTY_NAMES = {
  title: '名前', category: 'カテゴリ', tags: 'タグ', summary: '概要', state: '正史',
  ai_summary: 'AI要約', relations: '関連ページ', priority: '優先度', work_status: '状態', due_date: '期限'
};

function parseJson(value, label) {
  if (!value) return {};
  try { return JSON.parse(value); }
  catch { throw Object.assign(new Error(`${label} must be valid JSON`), { status: 500, code: 'server_misconfigured' }); }
}

export function databases() {
  const value = parseJson(process.env.DATABASES_JSON, 'DATABASES_JSON');
  if (!Object.keys(value).length) throw Object.assign(new Error('DATABASES_JSON is not configured'), { status: 500, code: 'server_misconfigured' });
  return value;
}

export function dataSourceId(key) {
  const id = databases()[key];
  if (!id) throw Object.assign(new Error(`Unknown or unconfigured database key: ${key}`), { status: 400, code: 'unknown_database' });
  return id;
}

export function propertyNames() {
  return { ...DEFAULT_PROPERTY_NAMES, ...parseJson(process.env.PROPERTY_NAMES_JSON, 'PROPERTY_NAMES_JSON') };
}


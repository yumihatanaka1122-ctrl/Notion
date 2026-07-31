import { propertyNames } from './config.js';

const text = (content) => [{ type: 'text', text: { content: String(content) } }];

export function toNotionProperties(properties = {}) {
  const names = propertyNames();
  const result = {};
  if (properties.title) result[names.title] = { title: text(properties.title) };
  if (properties.category) result[names.category] = { select: { name: properties.category } };
  if (properties.tags?.length) result[names.tags] = { multi_select: properties.tags.map((name) => ({ name })) };
  if (properties.summary) result[names.summary] = { rich_text: text(properties.summary) };
  if (properties.ai_summary) result[names.ai_summary] = { rich_text: text(properties.ai_summary) };
  if (properties.state) result[names.state] = { status: { name: properties.state } };
  if (properties.priority) result[names.priority] = { select: { name: properties.priority } };
  if (properties.work_status) result[names.work_status] = { status: { name: properties.work_status } };
  if (properties.due_date) result[names.due_date] = { date: { start: properties.due_date } };
  if (properties.relations?.length) result[names.relations] = { relation: properties.relations.map((relation) => ({ id: relation.page_id })) };
  return result;
}

export function toNotionBlocks(blocks = []) {
  return blocks.map((block) => {
    if (block.type === 'divider') return { object: 'block', type: 'divider', divider: {} };
    const type = block.type || 'paragraph';
    const value = { rich_text: block.rich_text || [] };
    if (type === 'to_do') value.checked = Boolean(block.checked);
    if (type === 'code') value.language = block.language || 'plain text';
    return { object: 'block', type, [type]: value };
  });
}

export function pageTitle(page) {
  for (const value of Object.values(page.properties || {})) {
    if (value.type === 'title') return value.title?.map((item) => item.plain_text).join('') || 'Untitled';
  }
  return 'Untitled';
}

export function normalisePage(page, database) {
  return {
    page_id: page.id,
    notion_url: page.url,
    title: pageTitle(page),
    database,
    last_edited_time: page.last_edited_time,
    created_time: page.created_time,
    raw_properties: page.properties
  };
}

export function simpleSimilarity(a = '', b = '') {
  const left = a.toLocaleLowerCase().trim();
  const right = b.toLocaleLowerCase().trim();
  if (!left || !right) return 0;
  if (left === right) return 1;
  const words = new Set(left.split(/\s+/));
  const other = new Set(right.split(/\s+/));
  const overlap = [...words].filter((word) => other.has(word)).length;
  return overlap / Math.max(words.size, other.size);
}


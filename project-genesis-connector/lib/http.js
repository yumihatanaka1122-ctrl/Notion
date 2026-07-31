export function allowMethods(response, methods) {
  response.setHeader('Allow', methods.join(', '));
  response.setHeader('Access-Control-Allow-Methods', methods.join(', '));
  response.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, X-Connector-Key');
}

export function methodGuard(request, response, methods) {
  allowMethods(response, methods);
  if (request.method === 'OPTIONS') {
    response.status(204).end();
    return false;
  }
  if (!methods.includes(request.method)) {
    response.status(405).json({ code: 'method_not_allowed', message: 'Method not allowed', retryable: false });
    return false;
  }
  return true;
}

export function error(response, status, code, message, retryable = false, details) {
  return response.status(status).json({ code, message, retryable, ...(details ? { details } : {}) });
}

export function sendNotionError(response, caught) {
  const status = caught.status || 502;
  const retryable = status === 429 || status >= 500;
  return error(response, status, caught.code || 'notion_error', caught.message || 'Notion request failed', retryable, caught.details);
}


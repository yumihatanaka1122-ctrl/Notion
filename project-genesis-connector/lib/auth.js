import { error } from './http.js';

export function requireConnectorKey(request, response) {
  const expected = process.env.CONNECTOR_API_KEY;
  if (!expected) {
    error(response, 500, 'server_misconfigured', 'CONNECTOR_API_KEY is not configured', false);
    return false;
  }
  const authorization = request.headers.authorization || '';
  const bearer = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const supplied = bearer || request.headers['x-connector-key'];
  if (!supplied || supplied !== expected) {
    error(response, 401, 'unauthorized', 'A valid connector API key is required', false);
    return false;
  }
  return true;
}


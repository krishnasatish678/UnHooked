import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { buildCoachRequest, parseCoachResponse, validateCheckIn } from './src/server/coaching.js';

const root = process.cwd();
const port = Number(process.env.PORT || 3000);
const types = { '.css': 'text/css; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml' };

function send(response, status, body, type = 'application/json; charset=utf-8') {
  response.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(typeof body === 'string' ? body : JSON.stringify(body));
}

async function readJson(request) {
  let body = ''; for await (const part of request) { body += part; if (body.length > 20_000) throw new Error('Request is too large.'); }
  try { return JSON.parse(body); } catch { throw new Error('Invalid JSON body.'); }
}

async function generateCoachResponse(checkIn) {
  if (!process.env.GEMINI_API_KEY) throw new Error('The coach is not configured. Add GEMINI_API_KEY to .env and restart the server.');
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify(buildCoachRequest(checkIn))
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload?.error?.message || 'Gemini could not generate a coaching response.');
  const text = payload?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('');
  if (!text) throw new Error('Gemini returned an empty response. Please try again.');
  return parseCoachResponse(text);
}

const server = createServer(async (request, response) => {
  try {
    if (request.method === 'POST' && request.url === '/api/coach') {
      const checkIn = validateCheckIn(await readJson(request));
      const coaching = await generateCoachResponse(checkIn);
      return send(response, 200, { coaching, generatedAt: new Date().toISOString() });
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') return send(response, 405, { error: 'Method not allowed.' });
    const path = request.url === '/' ? '/index.html' : request.url.split('?')[0];
    const filePath = normalize(join(root, path));
    if (!filePath.startsWith(root)) return send(response, 403, { error: 'Forbidden.' });
    const content = await readFile(filePath);
    response.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    return response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    const status = request.url === '/api/coach' ? 400 : 404;
    return send(response, status, { error: error.message || 'Something went wrong.' });
  }
});

server.listen(port, () => console.log(`UnHooked is running at http://localhost:${port}`));

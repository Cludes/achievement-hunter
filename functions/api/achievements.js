/**
 * Cloudflare Pages Function - GET /api/achievements?user=<login>
 *
 * GitHub profile achievements live only in the ?tab=achievements HTML (no API, and the
 * page isn't CORS-readable from the browser). This fetches it server-side, scrapes the
 * earned achievement names from the "Achievement: <name>" labels, adds CORS, caches 5min.
 */

export async function onRequestOptions() {
  return cors(new Response(null, { status: 204 }));
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const user = (url.searchParams.get('user') || '').trim();
  if (!/^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/.test(user)) {
    return cors(json({ error: 'invalid GitHub username' }, 400));
  }

  const cache = caches.default;
  const cacheKey = new Request(url.origin + '/__ach_' + user.toLowerCase(), { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) return cors(cached);

  let r;
  try {
    r = await fetch(`https://github.com/${user}?tab=achievements`, {
      headers: { 'User-Agent': 'achievement-hunter (+https://gh-achievement-hunter.pages.dev)', 'Accept': 'text/html' },
    });
  } catch (e) {
    return cors(json({ error: 'fetch failed', detail: String(e) }, 502));
  }
  if (r.status === 404) return cors(json({ user, found: false, earned: [] }));
  if (!r.ok) return cors(json({ error: `github HTTP ${r.status}` }, 502));

  const html = await r.text();
  // "Achievement: Pull Shark" (sometimes with a tier suffix like " x2") - capture the raw label.
  const raw = [...html.matchAll(/Achievement:\s*([^"<\n]+)/g)].map(m => m[1].trim()).filter(Boolean);
  const earned = [...new Set(raw)];

  const resp = json({ user, found: true, earned });
  resp.headers.set('Cache-Control', 'public, max-age=300');
  context.waitUntil(cache.put(cacheKey, resp.clone()));
  return cors(resp);
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json' } });
}
function cors(resp) {
  const h = new Headers(resp.headers);
  h.set('Access-Control-Allow-Origin', '*');
  h.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
  return new Response(resp.body, { status: resp.status, headers: h });
}

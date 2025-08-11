export function setCookie(headers, name, value, options = {}) {
  const parts = [`${name}=${value}`];
  if (options.maxAge !== undefined) parts.push(`Max-Age=${options.maxAge}`);
  if (options.path) parts.push(`Path=${options.path}`); else parts.push('Path=/');
  if (options.httpOnly !== false) parts.push('HttpOnly');
  if (options.secure !== false) parts.push('Secure');
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`); else parts.push('SameSite=Lax');
  headers.append('Set-Cookie', parts.join('; '));
}

export function getCookie(headers, name) {
  const cookie = headers.get('Cookie') || '';
  const map = Object.fromEntries(cookie.split(';').map(v => v.trim().split('=')));
  return map[name];
}

export function stateParam() {
  const rnd = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...rnd)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function createPKCECodes() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  const code_verifier = base64UrlEncode(array);
  const code_challenge = await sha256ToBase64Url(code_verifier);
  return { code_verifier, code_challenge };
}

function base64UrlEncode(bytes) {
  let str = '';
  bytes.forEach(b => { str += String.fromCharCode(b); });
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function sha256ToBase64Url(input) {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const b64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function createSession(env, userId) {
  const sessionId = stateParam();
  const ttl = Number(env.SESSION_TTL_SECONDS || 604800);
  const expiresAt = Math.floor(Date.now() / 1000) + ttl;
  await env.DB.prepare(`INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)`).bind(sessionId, userId, expiresAt).run();
  return { sessionId, cookie: sessionId };
}

export async function getSessionUser(ctx) {
  const { env, request } = ctx;
  const cookieName = env.SESSION_COOKIE_NAME || 'dl_session';
  const sid = getCookie(request.headers, cookieName);
  if (!sid) return null;
  const row = await env.DB.prepare(`SELECT u.* FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.id = ? AND s.expires_at > strftime('%s','now')`).bind(sid).first();
  if (!row) return null;
  return row;
}

export async function requireUser(ctx) {
  const user = await getSessionUser(ctx);
  if (!user) {
    ctx.data = json({ error: 'Not authenticated' }, 401);
    return null;
  }
  return user;
}

export async function upsertUserFromGoogle(env, { email, name, picture }) {
  // Handle undefined values by converting them to null for database compatibility
  const safeName = name || null;
  const safePicture = picture || null;
  
  await env.DB.prepare(`INSERT INTO users (email, name, profile_pic) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET name=excluded.name, profile_pic=excluded.profile_pic`).bind(email, safeName, safePicture).run();
  const row = await env.DB.prepare(`SELECT * FROM users WHERE email = ?`).bind(email).first();
  return row;
}

function json(data, status = 200) { return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }); }

export function requireAdmin(ctx, user) {
  const { env } = ctx;
  // Admin if user.is_admin = 1 OR user.email in ADMIN_EMAILS env (comma separated)
  const allow = (user && (user.is_admin === 1)) || (
    env.ADMIN_EMAILS && String(env.ADMIN_EMAILS).split(',').map(s => s.trim().toLowerCase()).includes(String(user?.email || '').toLowerCase())
  );
  if (!allow) return json({ error: 'Forbidden' }, 403);
  return null;
}

import { setCookie, getCookie } from '../lib/auth.js';

export async function onRequestGet({ env }) {
  const headers = new Headers({ Location: '/' });
  setCookie(headers, env.SESSION_COOKIE_NAME || 'dl_session', '', { maxAge: 0, path: '/', secure: false });
  return new Response(null, { status: 302, headers });
}

export async function onRequestPost(ctx) {
  const { env, request } = ctx;
  const cookieName = env.SESSION_COOKIE_NAME || 'dl_session';
  const sid = getCookie(request.headers, cookieName);
  
  if (sid) {
    // Delete session from database
    await env.DB.prepare(`DELETE FROM sessions WHERE id = ?`).bind(sid).run();
  }
  
  // Clear the session cookie
  const response = new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' }
  });
  
  setCookie(response.headers, cookieName, '', { 
    maxAge: 0, 
    secure: false // Set to false for localhost development
  });
  
  return response;
}

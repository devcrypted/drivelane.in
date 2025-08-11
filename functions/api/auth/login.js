import { createPKCECodes, setCookie, stateParam } from '../lib/auth.js';

export async function onRequestGet({ env }) {
  const { GOOGLE_CLIENT_ID, GOOGLE_REDIRECT_URI, SITE_URL } = env;
  const { code_verifier, code_challenge } = await createPKCECodes();
  const state = stateParam();

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', GOOGLE_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', GOOGLE_REDIRECT_URI || `${SITE_URL}/api/auth/callback`);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', code_challenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');

  const headers = new Headers({ Location: authUrl.toString() });
  setCookie(headers, 'dl_pkce_verifier', code_verifier, { httpOnly: true, secure: false, sameSite: 'Lax', maxAge: 600 });
  setCookie(headers, 'dl_oauth_state', state, { httpOnly: true, secure: false, sameSite: 'Lax', maxAge: 600 });
  return new Response(null, { status: 302, headers });
}

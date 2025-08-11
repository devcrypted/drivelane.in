import { getCookie, setCookie, createSession, upsertUserFromGoogle } from '../lib/auth.js';

export async function onRequestGet({ env, request }) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const verifier = getCookie(request.headers, 'dl_pkce_verifier');
  const savedState = getCookie(request.headers, 'dl_oauth_state');
  
  console.log('Auth callback:', { 
    hasCode: !!code, 
    hasVerifier: !!verifier, 
    hasState: !!state, 
    stateMatch: state === savedState 
  });
  
  if (!code || !verifier || !state || state !== savedState) {
    console.log('Auth validation failed:', { code: !!code, verifier: !!verifier, state: !!state, stateMatch: state === savedState });
    return new Response('Invalid auth flow', { status: 400 });
  }
  try {
    // Exchange code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        code,
        code_verifier: verifier,
        grant_type: 'authorization_code',
        redirect_uri: env.GOOGLE_REDIRECT_URI || `${env.SITE_URL}/api/auth/callback`
      })
    });
    const tokenJson = await tokenRes.json();
    console.log('Token response status:', tokenRes.status);
    console.log('Token response:', tokenJson);
    
    const idToken = tokenJson.id_token;
    if (!idToken) throw new Error('No id_token in response');

    // Get profile from id_token (JWT) by hitting Google tokeninfo
    const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
    const info = await infoRes.json();
    console.log('User info:', { email: info.email, name: info.name, picture: info.picture });
    
    const email = info.email;
    const name = info.name || null;
    const picture = info.picture || null;

    const user = await upsertUserFromGoogle(env, { email, name, picture });
    console.log('User created/updated:', { id: user.id, email: user.email });
    
    const { sessionId, cookie } = await createSession(env, user.id);
    console.log('Session created:', { sessionId });

    const headers = new Headers({ Location: '/' });
    setCookie(headers, env.SESSION_COOKIE_NAME || 'dl_session', cookie, { httpOnly: true, secure: false, sameSite: 'Lax', maxAge: env.SESSION_TTL_SECONDS || 604800, path: '/' });
    // Clear temp cookies
    setCookie(headers, 'dl_pkce_verifier', '', { maxAge: 0, path: '/' });
    setCookie(headers, 'dl_oauth_state', '', { maxAge: 0, path: '/' });

    return new Response(null, { status: 302, headers });
  } catch (e) {
    console.error('Auth callback error:', e);
    return new Response(`Auth failed: ${e.message}`, { status: 500 });
  }
}

import { getSessionUser } from '../lib/auth.js';

export async function onRequestGet(ctx) {
  const user = await getSessionUser(ctx);
  
  if (!user) {
    return new Response(JSON.stringify({ user: null }), {
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Check if user is admin
  const isAdmin = checkIfUserIsAdmin(ctx, user);
  
  return new Response(JSON.stringify({ 
    user: {
      ...user,
      isAdmin
    }
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}

function checkIfUserIsAdmin(ctx, user) {
  const { env } = ctx;
  // Admin if user.is_admin = 1 OR user.email in ADMIN_EMAILS env (comma separated)
  return (user && (user.is_admin === 1)) || (
    env.ADMIN_EMAILS && String(env.ADMIN_EMAILS).split(',').map(s => s.trim().toLowerCase()).includes(String(user?.email || '').toLowerCase())
  );
}

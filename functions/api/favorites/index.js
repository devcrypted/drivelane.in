import { getSessionUser } from '../lib/auth.js';

export async function onRequestGet(ctx) {
  const user = await getSessionUser(ctx);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const { env } = ctx;
  const rs = await env.DB
    .prepare(`SELECT c.id, c.name, c.description, c.price, c.image_refs, c.year, c.fuel_type, c.location, c.km_driven, c.features FROM favorites f JOIN cars c ON f.car_id = c.id WHERE f.user_id = ? ORDER BY f.created_at DESC`)
    .bind(user.id)
    .all();
  const favorites = rs.results.map(r => ({ 
    ...r, 
    image_refs: r.image_refs ? JSON.parse(r.image_refs) : [],
    features: r.features ? JSON.parse(r.features) : []
  }));
  return json({ success: true, favorites });
}

export async function onRequestPost(ctx) {
  const user = await getSessionUser(ctx);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const { request, env } = ctx;
  const body = await request.json().catch(() => ({}));
  const carId = body.car_id;
  if (!carId || Number.isNaN(Number(carId)) || Number(carId) <= 0) return json({ error: 'car_id must be a positive number' }, 400);
  
  try {
    // Check if favorite already exists
    const existing = await env.DB.prepare(`SELECT id FROM favorites WHERE user_id = ? AND car_id = ?`).bind(user.id, Number(carId)).first();
    
    if (existing) {
      // Remove favorite
      await env.DB.prepare(`DELETE FROM favorites WHERE user_id = ? AND car_id = ?`).bind(user.id, Number(carId)).run();
      return json({ success: true, added: false });
    } else {
      // Add favorite
      await env.DB.prepare(`INSERT INTO favorites (user_id, car_id) VALUES (?, ?)`).bind(user.id, Number(carId)).run();
      return json({ success: true, added: true });
    }
  } catch (e) {
    console.error('Favorites error:', e);
    return json({ error: 'Failed to update favorite' }, 500);
  }
}

function json(data, status = 200) { return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }); }

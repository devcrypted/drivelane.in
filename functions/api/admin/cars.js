import { getSessionUser, requireAdmin } from '../lib/auth.js';

export async function onRequestGet(ctx) {
  const user = await getSessionUser(ctx);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const forbidden = requireAdmin(ctx, user); if (forbidden) return forbidden;
  const { env } = ctx;
  const rs = await env.DB.prepare(`SELECT * FROM cars ORDER BY created_at DESC`).all();
  const cars = rs.results.map(r => ({
    ...r,
    features: r.features ? JSON.parse(r.features) : [],
    image_refs: r.image_refs ? JSON.parse(r.image_refs) : []
  }));
  return json({ cars });
}

export async function onRequestPost(ctx) {
  const user = await getSessionUser(ctx);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const forbidden = requireAdmin(ctx, user); if (forbidden) return forbidden;
  const { env, request } = ctx;

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    try {
      const car = await createOrUpdateCarFromForm(env, form);
      return json({ car });
    } catch (e) {
      return json({ error: 'Invalid form' }, 400);
    }
  } else {
    const body = await request.json().catch(() => ({}));
    const car = await createOrUpdateCar(env, body);
    return json({ car });
  }
}

export async function onRequestDelete(ctx) {
  const user = await getSessionUser(ctx);
  if (!user) return json({ error: 'Not authenticated' }, 401);
  const forbidden = requireAdmin(ctx, user); if (forbidden) return forbidden;
  const { env, request } = ctx;
  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id) return json({ error: 'id required' }, 400);
  // fetch image refs first
  const car = await env.DB.prepare(`SELECT image_refs FROM cars WHERE id = ?`).bind(Number(id)).first();
  const refs = car?.image_refs ? JSON.parse(car.image_refs) : [];
  await env.DB.prepare(`DELETE FROM cars WHERE id = ?`).bind(Number(id)).run();
  // best-effort delete images from R2
  try {
    if (Array.isArray(refs)) {
      await Promise.all(refs.map(key => env.CAR_IMAGES.delete(key).catch(() => null)));
    }
  } catch {}
  return json({ success: true });
}

async function createOrUpdateCarFromForm(env, form) {
  const payload = Object.fromEntries(Array.from(form.keys()).map(k => [k, form.get(k)]));
  const images = form.getAll('images');
  const uploadedRefs = [];
  for (const file of images) {
    if (file && typeof file === 'object' && file.arrayBuffer) {
      const key = `${Date.now()}-${file.name}`;
      await env.CAR_IMAGES.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type } });
      uploadedRefs.push(key);
    }
  }
  const image_refs = payload.image_refs ? JSON.parse(payload.image_refs) : [];
  const combined = [...image_refs, ...uploadedRefs];
  payload.image_refs = combined;
  return await createOrUpdateCar(env, payload);
}

async function createOrUpdateCar(env, body) {
  const { id, name, description, features, price, seller_name, seller_contact, image_refs } = body;
  if (!name || !price) throw new Error('name and price required');
  const featuresJson = JSON.stringify(Array.isArray(features) ? features : (features ? JSON.parse(features) : []));
  const imagesJson = JSON.stringify(Array.isArray(image_refs) ? image_refs : (image_refs ? JSON.parse(image_refs) : []));
  if (id) {
    await env.DB.prepare(`UPDATE cars SET name=?, description=?, features=?, price=?, seller_name=?, seller_contact=?, image_refs=? WHERE id=?`)
      .bind(name, description || '', featuresJson, Number(price), seller_name || '', seller_contact || '', imagesJson, Number(id)).run();
    const row = await env.DB.prepare(`SELECT * FROM cars WHERE id=?`).bind(Number(id)).first();
    return normalize(row);
  } else {
    await env.DB.prepare(`INSERT INTO cars (name, description, features, price, seller_name, seller_contact, image_refs) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .bind(name, description || '', featuresJson, Number(price), seller_name || '', seller_contact || '', imagesJson).run();
    const row = await env.DB.prepare(`SELECT * FROM cars ORDER BY id DESC LIMIT 1`).first();
    return normalize(row);
  }
}

function normalize(row) {
  return { ...row, features: row.features ? JSON.parse(row.features) : [], image_refs: row.image_refs ? JSON.parse(row.image_refs) : [] };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}

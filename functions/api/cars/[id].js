export async function onRequestGet({ env, params }) {
  const { DB } = env;
  const id = params.id;
  const row = await DB.prepare(`SELECT * FROM cars WHERE id = ?`).bind(id).first();
  if (!row) return json({ error: 'Not found' }, 404);
  const car = {
    ...row,
    features: row.features ? JSON.parse(row.features) : [],
    image_refs: row.image_refs ? JSON.parse(row.image_refs) : []
  };
  return json({ car }, { 'Cache-Control': 'public, s-maxage=120' });
}

function json(data, statusOrHeaders = {}) {
  let status = 200; let headers = { 'Content-Type': 'application/json' };
  if (typeof statusOrHeaders === 'number') status = statusOrHeaders; else headers = { ...headers, ...statusOrHeaders };
  return new Response(JSON.stringify(data), { status, headers });
}

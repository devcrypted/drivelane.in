// Image proxy from R2, with simple width/height limiting via Cloudflare Images resizing (if enabled) fallback to raw R2
export async function onRequestGet({ env, params, request }) {
  const { CAR_IMAGES } = env;
  const ref = decodeURIComponent(params.ref);
  const url = new URL(request.url);
  const w = url.searchParams.get('w');
  const h = url.searchParams.get('h');

  try {
  const obj = await CAR_IMAGES.get(ref);
    if (!obj) return new Response('Not found', { status: 404 });

    const headers = new Headers();
    const type = obj.httpMetadata?.contentType || 'image/jpeg';
    headers.set('Content-Type', type);
  headers.set('Cache-Control', 'public, max-age=3600');
  const etag = obj.httpEtag || `W/"${ref}-${obj.size}-${obj.uploaded || ''}"`;
  headers.set('ETag', etag);
  const inm = request.headers.get('If-None-Match');
  if (inm && inm === etag) return new Response(null, { status: 304, headers });

  // For simplicity, return original bytes. Resizing via Cloudflare Image Resizing requires fetching an external URL.
  return new Response(await obj.arrayBuffer(), { headers });
  } catch (e) {
    return new Response('Error', { status: 500 });
  }
}

export async function onRequestHead(args) {
  // Reuse GET logic for headers/etag without body
  const res = await onRequestGet(args);
  return new Response(null, { status: res.status, headers: res.headers });
}

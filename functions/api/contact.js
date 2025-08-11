export async function onRequestPost({ env, request }) {
  const data = await request.json().catch(() => ({}));
  const { name, email, message } = data;
  if (!name || !email || !message) return json({ error: 'All fields required' }, 400);

  // Send via Web3Forms
  const payload = new URLSearchParams({
    access_key: env.WEB3FORMS_ACCESS_KEY || '',
    subject: 'Drivelane contact form',
    from_name: 'Drivelane',
    name, email, message,
    replyto: email,
    to: env.CONTACT_EMAIL || 'drivelane.in@gmail.com'
  });

  try {
    const res = await fetch(env.WEB3FORMS_ENDPOINT || 'https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: payload
    });
    const jsonRes = await res.json();
    if (jsonRes.success) return json({ success: true });
    return json({ error: 'Failed to send' }, 500);
  } catch (e) {
    return json({ error: 'Error sending' }, 500);
  }
}

function json(data, status = 200) { return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }); }

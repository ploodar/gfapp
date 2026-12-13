// Vercel serverless function: keeps the Google client secret off the device.
//   POST { code }           -> exchanges a one-time sign-in code for access + refresh tokens
//   POST { refresh_token }  -> returns a fresh 1-hour access token
// Env vars (Vercel > Settings > Environment Variables):
//   VITE_GOOGLE_CLIENT_ID   (same one the app uses)
//   GOOGLE_CLIENT_SECRET    (from the same OAuth client; never prefix with VITE_)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const clientId = process.env.VITE_GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !secret) return res.status(501).json({ error: 'GOOGLE_CLIENT_SECRET not configured' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const params = new URLSearchParams({ client_id: clientId, client_secret: secret });
  if (body.code) {
    params.set('grant_type', 'authorization_code');
    params.set('code', String(body.code));
    params.set('redirect_uri', 'postmessage'); // required for the GIS popup code flow
  } else if (body.refresh_token) {
    params.set('grant_type', 'refresh_token');
    params.set('refresh_token', String(body.refresh_token));
  } else {
    return res.status(400).json({ error: 'code or refresh_token required' });
  }

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params,
  });
  const j = await r.json();
  if (!r.ok) return res.status(r.status).json({ error: j.error || 'token_error', detail: j.error_description });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    access_token: j.access_token,
    expires_in: j.expires_in,
    refresh_token: j.refresh_token, // only present on the first exchange
  });
}

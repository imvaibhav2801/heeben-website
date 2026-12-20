'use strict';

// Vercel catch-all API function. The frontend uses same-origin /api/* requests,
// so the browser keeps the HttpOnly session cookie on heeben.com while this
// function forwards requests to the Render Python service.
module.exports = async function handler(req, res) {
  const backend = (process.env.HEEBEN_API_URL || '').trim().replace(/\\/+$/, '');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (!backend) {
    return res.status(503).json({
      error: 'Heeben API is not configured. Set HEEBEN_API_URL to the live Render backend URL in Vercel, then redeploy.'
    });
  }

  const incomingUrl = req.url || '/api';
  const target = backend + (incomingUrl.startsWith('/') ? incomingUrl : '/' + incomingUrl);
  const headers = {
    accept: req.headers.accept || 'application/json',
    'x-forwarded-proto': (req.headers['x-forwarded-proto'] || 'https').split(',')[0].trim(),
    'x-forwarded-for': req.headers['x-forwarded-for'] || req.socket?.remoteAddress || ''
  };
  for (const name of ['content-type', 'cookie']) {
    if (req.headers[name]) headers[name] = req.headers[name];
  }

  const options = { method: req.method, headers, redirect: 'manual' };
  if (!['GET', 'HEAD'].includes(req.method)) {
    const chunks = [];
    for await (const chunk of req) chunks.push(Buffer.from(chunk));
    options.body = Buffer.concat(chunks);
  }

  try {
    const upstream = await fetch(target, options);
    const contentType = upstream.headers.get('content-type');
    if (contentType) res.setHeader('Content-Type', contentType);

    const cookies = typeof upstream.headers.getSetCookie === 'function'
      ? upstream.headers.getSetCookie()
      : (upstream.headers.get('set-cookie') ? [upstream.headers.get('set-cookie')] : []);
    if (cookies.length) res.setHeader('Set-Cookie', cookies);

    const body = Buffer.from(await upstream.arrayBuffer());
    return res.status(upstream.status).send(body);
  } catch (error) {
    console.error('Heeben API proxy failed:', error);
    return res.status(502).json({
      error: 'Heeben could not reach its backend. Check that the Render service is running and HEEBEN_API_URL is correct.'
    });
  }
};

module.exports.config = { api: { bodyParser: false } };

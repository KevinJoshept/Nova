import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));
const token = process.env.MP_ACCESS_TOKEN;
const origin = process.env.NOVA_SITE_ORIGIN || 'https://kevinjoshept.github.io';
const site = (process.env.NOVA_SITE_URL || 'https://kevinjoshept.github.io/Nova').replace(/\/$/, '');
const port = Number(process.env.PORT || 3000);

http.createServer(async (req, res) => {
  if (req.headers.origin === origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  const reply = (code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  if (req.url === '/health' && req.method === 'GET')
    return reply(token ? 200 : 503, { configured: Boolean(token) });
  if (req.url !== '/orders' || !['POST', 'OPTIONS'].includes(req.method)) return reply(404, { error: 'Ruta no encontrada' });
  if (req.headers.origin !== origin) return reply(403, { error: 'Origen no permitido' });
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (!token) return reply(503, { error: 'Falta configurar Mercado Pago' });
  try {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 20000) return reply(413, { error: 'Solicitud demasiado grande' });
    }
    const input = JSON.parse(raw);
    if (typeof input.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) ||
        !Array.isArray(input.items) || !input.items.length || input.items.length > 100)
      return reply(400, { error: 'Correo o productos inválidos' });
    const items = [];
    let total = 0;
    for (const entry of input.items) {
      const product = catalog.find(p => p.title === entry.name && p.price === entry.price);
      if (!product || !Number.isInteger(entry.qty) || entry.qty < 1 || entry.qty > 99)
        return reply(400, { error: 'Producto o cantidad inválidos' });
      total += product.price * entry.qty;
      items.push({ title: product.title, quantity: entry.qty, unit_price: product.price.toFixed(2) });
    }
    const reference = 'nova-' + randomUUID();
    const response = await fetch('https://api.mercadopago.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        'X-Idempotency-Key': randomUUID()
      },
      body: JSON.stringify({
        type: 'online', processing_mode: 'manual', total_amount: total.toFixed(2),
        external_reference: reference, payer: { email: input.email }, items,
        config: { online: { success_url: site + '/resultado-pago.html',
          failure_url: site + '/resultado-pago.html', pending_url: site + '/resultado-pago.html', auto_return: 'all' } }
      }),
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) return reply(502, { error: 'Mercado Pago no pudo crear la orden' });
    const order = await response.json();
    const checkout = new URL(order.checkout_url);
    if (checkout.protocol !== 'https:' || !checkout.hostname.endsWith('.mercadopago.com.co'))
      return reply(502, { error: 'Respuesta de pago inesperada' });
    console.log('Orden creada', order.id, reference);
    return reply(200, { checkout_url: checkout.href, order_id: order.id, reference });
  } catch {
    return reply(400, { error: 'No se pudo crear la orden' });
  }
}).listen(port, () => console.log('Nova payments listening on port ' + port));

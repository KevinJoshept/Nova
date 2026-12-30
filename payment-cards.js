(() => {
  const form = document.querySelector('#card-checkout');
  const status = document.querySelector('#payment-status');
  const button = form.querySelector('button');
  const api = (window.NOVA_PAYMENT_API || '').replace(/\/$/, '');
  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem('nova-cart-v1') || '[]');
    if (Array.isArray(saved)) cart = saved.filter(item => item && typeof item.name === 'string' &&
      Number.isSafeInteger(item.price) && item.price > 0 && Number.isInteger(item.qty) &&
      item.qty > 0 && item.qty <= 99);
  } catch {}
  const money = n => new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0
  }).format(n);
  const list = document.querySelector('#card-order-items');
  for (const item of cart) {
    const li = document.createElement('li');
    li.textContent = item.qty + ' × ' + item.name + ' — ' + money(item.qty * item.price);
    list.appendChild(li);
  }
  document.querySelector('#card-order-total').textContent = 'Total: ' +
    money(cart.reduce((sum, item) => sum + item.price * item.qty, 0));
  if (!cart.length) {
    status.textContent = 'Agrega productos al carrito antes de pagar.';
    button.disabled = true;
  } else if (!api) {
    status.textContent = 'El pago con tarjetas todavía no está habilitado. No se realizará ningún cobro.';
    button.disabled = true;
  } else {
    button.disabled = true;
    status.textContent = 'Comprobando disponibilidad del pago…';
    fetch(api + '/health', { signal: AbortSignal.timeout(75000) })
      .then(async response => {
        if (!response.ok || !(await response.json()).configured) throw new Error('No disponible');
        status.textContent = 'Ingresa tu correo para continuar a Mercado Pago y elegir tu tarjeta.';
        button.disabled = false;
      })
      .catch(() => {
        status.textContent = 'El pago con tarjetas todavía no está disponible. Inténtalo más tarde.';
      });
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!api || !cart.length || button.disabled) return;
    button.disabled = true;
    status.textContent = 'Preparando tu pago…';
    try {
      const response = await fetch(api + '/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.elements.email.value.trim(), items: cart })
      });
      const data = await response.json();
      if (!response.ok || !data.checkout_url) throw new Error('Pago no disponible');
      const url = new URL(data.checkout_url);
      if (url.protocol !== 'https:' || !url.hostname.endsWith('.mercadopago.com.co'))
        throw new Error('Destino inesperado');
      window.location.assign(url.href);
    } catch {
      status.textContent = 'No se pudo iniciar el pago. Inténtalo de nuevo más tarde.';
      button.disabled = false;
    }
  });
})();

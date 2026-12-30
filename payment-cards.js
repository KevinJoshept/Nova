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
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.querySelector('#card-order-total').textContent = 'Total: ' + money(total);
  const showManualPayment = () => {
    if (!cart.length || document.querySelector('#manual-payment')) return;
    form.hidden = true;
    form.style.display = 'none';
    const section = document.createElement('section');
    section.id = 'manual-payment';
    const note = document.createElement('p');
    note.textContent = 'Pago manual. En Mercado Pago escribe este monto en pesos colombianos: ' + total +
      '. El pago no se vincula automáticamente al carrito. Contacta a Nova para confirmar tu pedido.';
    const link = document.createElement('a');
    link.className = 'continue';
    link.href = 'https://link.mercadopago.com.co/novatecnologies';
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Abrir enlace de pago de Nova';
    const contact = document.createElement('a');
    contact.href = 'contacto.html';
    contact.textContent = 'Contactar a Nova';
    section.append(note, link, contact);
    form.after(section);
  };
  if (!cart.length) {
    status.textContent = 'Agrega productos al carrito antes de pagar.';
    button.disabled = true;
  } else if (!api) {
    status.textContent = 'El pago automático todavía no está habilitado.';
    button.disabled = true;
    showManualPayment();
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
        status.textContent = 'El pago automático no está disponible. Puedes usar el enlace manual.';
        showManualPayment();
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
      status.textContent = 'No se pudo iniciar el pago automático. También puedes usar el enlace manual.';
      button.disabled = false;
      showManualPayment();
    }
  });
})();

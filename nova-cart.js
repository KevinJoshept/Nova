(() => {
  const storageKey = 'nova-cart-v1';
  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(saved)) cart = saved.filter(item =>
      item && typeof item.name === 'string' && Number.isSafeInteger(item.price) &&
      item.price > 0 && Number.isSafeInteger(item.qty) && item.qty > 0 && item.qty <= 99);
  } catch {}
  const money = value => new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0
  }).format(value);
  const save = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
  };
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nova-cart-toggle';
  toggle.setAttribute('aria-haspopup', 'dialog');
  toggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M2 3h3l3 12h11l3-9H6"/><circle cx="10" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>
  </svg><span class="nova-cart-badge" aria-hidden="true">0</span>`;
  document.body.appendChild(toggle);
  const dialog = document.createElement('dialog');
  dialog.className = 'nova-cart-dialog';
  dialog.setAttribute('aria-labelledby', 'nova-cart-title');
  dialog.innerHTML = `<div class="nova-cart-heading"><h2 id="nova-cart-title">Carrito de compras</h2>
    <button type="button" class="nova-cart-close" aria-label="Cerrar carrito">×</button></div>
    <div class="nova-cart-items"></div>
    <p class="nova-cart-total"></p>
    <div class="nova-payment-label" id="nova-payment-label">Método de pago preferido</div>
    <select id="nova-payment" hidden>
      <option value="">Selecciona un método</option>
      <option>Tarjeta débito</option>
      <option>Tarjeta crédito</option>
      <option>Nequi</option>
      <option>Daviplata</option>
      <option>Mercado Pago</option>
      <option>PSE</option>
    </select>
    <a class="nova-cart-pay">Pagar</a>
    <div class="nova-cart-actions"><button type="button" class="nova-cart-clear">Vaciar carrito</button>
    <a class="nova-cart-order">Solicitar pedido por correo</a></div>
    <p class="nova-cart-note">El pedido se enviará desde tu aplicación de correo. No se realiza ningún cobro en esta página.</p>`;
  document.body.appendChild(dialog);
  const items = dialog.querySelector('.nova-cart-items');
  const total = dialog.querySelector('.nova-cart-total');
  const clear = dialog.querySelector('.nova-cart-clear');
  const order = dialog.querySelector('.nova-cart-order');
  const payment = dialog.querySelector('#nova-payment');
  const choices = document.createElement('div');
  choices.className = 'nova-payment-choices';
  choices.setAttribute('role', 'radiogroup');
  choices.setAttribute('aria-labelledby', 'nova-payment-label');
  const paymentIcons = {
    'Tarjeta débito': 'debito', 'Tarjeta crédito': 'credito', 'Nequi': 'nequi',
    'Daviplata': 'daviplata', 'Mercado Pago': 'mercado-pago', 'PSE': 'pse'
  };
  for (const [name, icon] of Object.entries(paymentIcons)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'nova-payment-choice';
    radio.value = name;
    const image = document.createElement('img');
    image.src = 'pago-icono-' + icon + '.svg';
    image.alt = '';
    const text = document.createElement('span');
    text.textContent = name;
    radio.addEventListener('change', () => {
      payment.value = name;
      payment.dispatchEvent(new Event('change'));
    });
    label.append(radio, image, text);
    choices.appendChild(label);
  }
  payment.after(choices);
  const pay = dialog.querySelector('.nova-cart-pay');
  const methods = { 'Tarjeta débito': 'debito', 'Tarjeta crédito': 'credito',
    'Nequi': 'nequi', 'Daviplata': 'daviplata', 'Mercado Pago': 'mercado-pago', 'PSE': 'pse' };
  function updateOrder(amount, count) {
    if (!count || !payment.value) {
      pay.removeAttribute('href');
      pay.setAttribute('aria-disabled', 'true');
      pay.tabIndex = -1;
      order.removeAttribute('href');
      order.setAttribute('aria-disabled', 'true');
      order.tabIndex = -1;
      return;
    }
    pay.href = 'pago-' + methods[payment.value] + '.html';
    pay.removeAttribute('aria-disabled');
    pay.removeAttribute('tabindex');
    const body = 'Hola, deseo solicitar estos productos de Nova Technologies:\n\n' +
      cart.map(item => item.qty + ' × ' + item.name + ' — ' + money(item.price * item.qty)).join('\n') +
      '\n\nTotal estimado: ' + money(amount) + '\nMétodo preferido: ' + payment.value;
    order.href = 'mailto:info@novasolutions.com?subject=' + encodeURIComponent('Solicitud de pedido Nova') +
      '&body=' + encodeURIComponent(body);
    order.removeAttribute('aria-disabled');
    order.removeAttribute('tabindex');
  }
  payment.addEventListener('change', render);
  function render() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const amount = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    toggle.querySelector('.nova-cart-badge').textContent = String(count);
    toggle.setAttribute('aria-label', 'Carrito de compras, ' + count + ' artículos');
    items.replaceChildren();
    if (!cart.length) {
      const empty = document.createElement('p');
      empty.textContent = 'Tu carrito está vacío.';
      items.appendChild(empty);
    }
    cart.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'nova-cart-row';
      const name = document.createElement('strong');
      name.textContent = item.name;
      const price = document.createElement('span');
      price.textContent = money(item.price * item.qty);
      const controls = document.createElement('div');
      controls.className = 'nova-cart-controls';
      function control(label, text, action) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.setAttribute('aria-label', label + ': ' + item.name);
        button.addEventListener('click', () => {
          action(); save(); render();
          (items.querySelector('button') || dialog.querySelector('.nova-cart-close')).focus();
        });
        controls.appendChild(button);
      }
      control('Reducir cantidad', '−', () => { if (--item.qty <= 0) cart.splice(index, 1); });
      const quantity = document.createElement('span');
      quantity.textContent = String(item.qty);
      controls.appendChild(quantity);
      control('Aumentar cantidad', '+', () => { item.qty = Math.min(99, item.qty + 1); });
      control('Eliminar', 'Eliminar', () => cart.splice(index, 1));
      row.append(name, price, controls);
      items.appendChild(row);
    });
    total.textContent = 'Total: ' + money(amount);
    clear.disabled = !count;
    payment.disabled = !count;
    choices.querySelectorAll('input').forEach(radio => { radio.disabled = !count; });
    updateOrder(amount, count);
  }
  toggle.addEventListener('click', () => { render(); dialog.showModal(); });
  dialog.querySelector('.nova-cart-close').addEventListener('click', () => dialog.close());
  clear.addEventListener('click', () => { cart = []; save(); render(); });
  dialog.addEventListener('close', () => toggle.focus());
  document.querySelectorAll('.product .buy-button').forEach(button => {
    const card = button.closest('.product');
    const name = card.querySelector('h3')?.textContent.trim();
    const price = Number((card.querySelector('.price')?.textContent || '').replace(/\D/g, ''));
    if (!name || !Number.isSafeInteger(price) || price <= 0) return;
    button.type = 'button';
    button.textContent = 'Agregar al carrito';
    button.addEventListener('click', () => {
      const existing = cart.find(item => item.name === name && item.price === price);
      if (existing) existing.qty = Math.min(99, existing.qty + 1);
      else cart.push({ name, price, qty: 1 });
      save(); render();
      button.textContent = 'Agregado ✓';
      clearTimeout(button._novaTimer);
      button._novaTimer = setTimeout(() => { button.textContent = 'Agregar al carrito'; }, 1200);
    });
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey) window.location.reload();
  });
  render();
})();

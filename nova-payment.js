(() => {
  const methods = {
    pse: ['PSE', 'https://www.mercadopago.com.co/herramientas-para-vender/check-out'],
    debito: ['Tarjeta débito', 'https://www.mercadopago.com.co/herramientas-para-vender/check-out'],
    credito: ['Tarjeta crédito', 'https://www.mercadopago.com.co/herramientas-para-vender/check-out'],
    nequi: ['Nequi', 'https://www.nequi.com.co/negocios'],
    daviplata: ['Daviplata', 'https://www.daviplata.com/'],
    'mercado-pago': ['Mercado Pago', 'https://www.mercadopago.com.co/']
  };
  const method = document.body.dataset.method;
  const details = methods[method];
  if (!details) return;
  document.querySelector('h1').textContent = 'Pago con ' + details[0];
  const link = document.querySelector('#continue-payment');
  const status = document.querySelector('#payment-status');
  const configured = window.NOVA_PAYMENT_LINKS?.[method];
  let valid = false;
  try { valid = Boolean(configured && new URL(configured).protocol === 'https:'); } catch {}
  if (valid) {
    link.href = configured;
    link.hidden = false;
    status.textContent = method === 'pse' ? 'Continúa a Mercado Pago y selecciona PSE si está disponible en el checkout.' : 'Continúa al enlace de cobro de Nova para completar el pago.';
  } else {
    status.textContent = 'El enlace de cobro de Nova para este método todavía no está configurado. No se ha realizado ningún pago.';
  }
  document.querySelector('#provider-info').href = details[1];
})();

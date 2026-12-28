(() => {
  const menu = document.querySelector('.menu');
  if (!menu) return;
  const key = 'nova-location-v1';
  let saved = '';
  try { saved = localStorage.getItem(key) || ''; } catch {}
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'nova-location-trigger';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>
  </svg><span></span>`;
  const label = trigger.querySelector('span');
  const refresh = () => {
    label.textContent = saved || 'Ingresa tu ubicación';
    trigger.setAttribute('aria-label', saved ? 'Cambiar ubicación: ' + saved : 'Ingresa tu ubicación');
    trigger.title = saved || 'Ingresa tu ubicación';
  };
  menu.insertBefore(trigger, menu.querySelector('.nova-search') || null);
  const dialog = document.createElement('dialog');
  dialog.className = 'nova-location-dialog';
  dialog.setAttribute('aria-labelledby', 'nova-location-title');
  dialog.innerHTML = `<h2 id="nova-location-title">Ingresa tu ubicación</h2>
    <form>
      <label for="nova-location-input">Ciudad o dirección</label>
      <input id="nova-location-input" placeholder="Escribe tu ubicación" maxlength="120" required>
      <button type="button" class="nova-location-detect">Usar mi ubicación actual</button>
      <p class="nova-location-status" role="status"></p>
      <div class="nova-location-actions">
        <button type="submit">Guardar</button>
        <button type="button" class="nova-location-clear">Borrar</button>
        <button type="button" class="nova-location-close">Cancelar</button>
      </div>
    </form>
    <p class="nova-location-note">La ubicación se guarda solo en este navegador.</p>`;
  document.body.appendChild(dialog);
  const form = dialog.querySelector('form');
  const input = dialog.querySelector('input');
  const status = dialog.querySelector('[role="status"]');
  const detect = dialog.querySelector('.nova-location-detect');
  function store(value) {
    saved = value;
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch {}
    refresh();
  }
  trigger.addEventListener('click', () => {
    input.value = saved;
    status.textContent = '';
    dialog.showModal();
    input.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (input.value.trim()) { store(input.value.trim()); dialog.close(); }
  });
  dialog.querySelector('.nova-location-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.nova-location-clear').addEventListener('click', () => {
    store(''); input.value = ''; status.textContent = 'Ubicación borrada.';
  });
  detect.addEventListener('click', () => {
    if (!navigator.geolocation) { status.textContent = 'Tu navegador no permite obtener la ubicación.'; return; }
    detect.disabled = true;
    status.textContent = 'Esperando permiso y ubicación…';
    navigator.geolocation.getCurrentPosition(position => {
      input.value = position.coords.latitude.toFixed(5) + ', ' + position.coords.longitude.toFixed(5);
      status.textContent = 'Ubicación encontrada. Pulsa Guardar para conservarla.';
      detect.disabled = false;
    }, () => {
      status.textContent = 'No se pudo obtener la ubicación. Puedes escribirla manualmente.';
      detect.disabled = false;
    }, { timeout: 10000, maximumAge: 60000 });
  });
  dialog.addEventListener('close', () => trigger.focus());
  refresh();
})();

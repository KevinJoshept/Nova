(() => {
  const menu = document.querySelector('.menu');
  if (!menu || !Array.isArray(window.NOVA_SEARCH_INDEX)) return;
  const widget = document.createElement('div');
  widget.className = 'nova-search';
  widget.innerHTML = `<form role="search" class="nova-search-form">
    <input type="search" aria-label="Buscar en Nova" placeholder="Buscar productos o páginas" autocomplete="off" aria-controls="nova-search-results">
    <button type="submit" aria-label="Buscar">Buscar</button>
  </form><ul id="nova-search-results" class="nova-search-results" hidden></ul>
  <span class="nova-search-status" role="status" aria-live="polite"></span>`;
  menu.appendChild(widget);
  const form = widget.querySelector('form');
  const input = widget.querySelector('input');
  const list = widget.querySelector('ul');
  const status = widget.querySelector('[role="status"]');
  const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const entries = window.NOVA_SEARCH_INDEX.map(item => ({
    ...item, searchable: normalize([item.title, item.description, item.keywords].join(' '))
  }));
  let matches = [];
  function close() {
    list.hidden = true;
    status.textContent = '';
  }
  function update() {
    const query = normalize(input.value.trim());
    list.replaceChildren();
    matches = [];
    if (!query) { close(); return; }
    const words = query.split(/\s+/);
    matches = entries.filter(item => words.every(word => item.searchable.includes(word))).slice(0, 12);
    if (!matches.length) {
      const li = document.createElement('li');
      li.textContent = 'No se encontraron resultados.';
      list.appendChild(li);
    } else {
      matches.forEach(item => {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.url;
        link.textContent = item.title;
        const detail = document.createElement('small');
        detail.textContent = item.description;
        link.appendChild(detail);
        li.appendChild(link);
        list.appendChild(li);
      });
    }
    list.hidden = false;
    status.textContent = matches.length + ' resultados mostrados';
  }
  input.addEventListener('input', update);
  input.addEventListener('focus', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    update();
    if (matches.length) window.location.href = matches[0].url;
  });
  widget.addEventListener('keydown', event => {
    if (event.key === 'Escape') { close(); input.focus(); close(); }
  });
  document.addEventListener('click', event => {
    if (!widget.contains(event.target)) close();
  });
  widget.addEventListener('focusout', event => {
    if (!widget.contains(event.relatedTarget)) close();
  });
})();

(() => {
  const section = document.querySelector('.nova-carousel');
  if (!section || !Array.isArray(window.NOVA_CAROUSEL_PRODUCTS)) return;
  const track = section.querySelector('.nova-carousel-track');
  const previous = section.querySelector('[data-previous]');
  const next = section.querySelector('[data-next]');
  const pause = section.querySelector('[data-pause]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduced.matches;
  let hovering = false;
  let focused = false;
  window.NOVA_CAROUSEL_PRODUCTS.forEach(product => {
    const link = document.createElement('a');
    link.className = 'nova-carousel-card';
    link.href = product.url;
    const image = document.createElement('img');
    image.alt = product.title;
    image.loading = 'lazy';
    image.src = product.image;
    image.addEventListener('error', () => { image.src = product.fallback; }, { once: true });
    const title = document.createElement('strong');
    title.textContent = product.title;
    const price = document.createElement('span');
    price.textContent = product.price;
    link.append(image, title, price);
    track.appendChild(link);
  });
  function move(direction) {
    const card = track.firstElementChild;
    if (!card) return;
    const step = card.getBoundingClientRect().width + 16;
    const end = track.scrollWidth - track.clientWidth;
    let target = track.scrollLeft + direction * step;
    if (direction > 0 && track.scrollLeft >= end - 2) target = 0;
    if (direction < 0 && track.scrollLeft <= 2) target = end;
    track.scrollTo({ left: Math.max(0, Math.min(end, target)), behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  function updatePause() {
    pause.textContent = paused ? 'Reproducir' : 'Pausar';
    pause.setAttribute('aria-pressed', String(paused));
  }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  pause.addEventListener('click', () => { paused = !paused; updatePause(); });
  section.addEventListener('mouseenter', () => { hovering = true; });
  section.addEventListener('mouseleave', () => { hovering = false; });
  section.addEventListener('focusin', () => { focused = true; });
  section.addEventListener('focusout', event => { focused = section.contains(event.relatedTarget); });
  reduced.addEventListener('change', () => { paused = reduced.matches; updatePause(); });
  updatePause();
  setInterval(() => {
    if (!paused && !hovering && !focused && !document.hidden) move(1);
  }, 5000);
})();

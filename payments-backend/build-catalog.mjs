import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const catalog = new Map();
for (const page of ['portatiles', 'todoenuno', 'impresoras', 'accesorios', 'tienda']) {
  const html = readFileSync(new URL(page + '.html', root), 'utf8');
  for (const match of html.matchAll(/<h3>([^<]+)<\/h3>[\s\S]*?<p class="price">([^<]+)<\/p>/g)) {
    const title = match[1].trim().replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    const price = Number(match[2].replace(/\D/g, ''));
    if (!Number.isSafeInteger(price) || price <= 0) throw new Error('Precio inválido: ' + title);
    catalog.set(JSON.stringify([title, price]), { title, price });
  }
}
writeFileSync(new URL('./catalog.json', import.meta.url),
  JSON.stringify([...catalog.values()], null, 2) + '\n');

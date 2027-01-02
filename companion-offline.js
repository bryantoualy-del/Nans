/* Offline copy of the local Companion shell. Game state keeps its existing storage. */
const scope = new URL(self.registration.scope);
const index = new URL('index.html', scope);
const cachePrefix = 'rpg-companion-shell:' + scope.pathname + ':';
const cacheVersion = cachePrefix + 'ds-compact-tablet-v1.1.0';

function localAssets(text, origin, pattern) {
  return [...text.matchAll(pattern)].map(match => new URL(match[1], origin))
    .filter(url => url.href.startsWith(scope.href) && /\.(js|css|png|webp|svg|ico|webmanifest)$/.test(url.pathname));
}

self.addEventListener('install', event => event.waitUntil((async () => {
  const response = await fetch(index, {cache: 'reload'});
  if (!response.ok) throw new Error('Application indisponible');
  const html = await response.clone().text();
  const assets = localAssets(html, index, /\b(?:src|href)="([^"<>]+)"/g);
  const styles = assets.filter(url => url.pathname.endsWith('.css'));
  const cssAssets = await Promise.all(styles.map(async url => {
    const css = await fetch(url);
    return css.ok ? localAssets(await css.text(), url, /url\(['"]?([^'")]+)['"]?\)/g) : [];
  }));
  const provenance = await fetch(new URL('design-system/characteristics/v1.0.1/source.json', scope));
  if (!provenance.ok) throw new Error('Manifeste des pictogrammes indisponible');
  const {icons} = await provenance.json();
  const iconUrls = Object.values(icons).map(icon => new URL(icon.path, scope));
  const cache = await caches.open(cacheVersion);
  const urls = new Set([...assets, ...cssAssets.flat(), ...iconUrls].map(url => url.href));
  await Promise.all([...urls].map(async url => {
    const asset = await fetch(url);
    if (asset.ok) await cache.put(url, asset);
  }));
  await cache.put(index, response);
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheVersion).map(key => caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || !url.href.startsWith(scope.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheVersion);
    const shell = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === index.pathname);
    try {
      const response = await fetch(request);
      if (response.ok && (shell || /\.(js|css|png|webp|svg|ico|webmanifest)$/.test(url.pathname))) {
        await cache.put(shell ? index : request, response.clone());
      }
      return response;
    } catch {
      return await cache.match(shell ? index : request) || Response.error();
    }
  })());
});

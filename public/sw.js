const SHELL_CACHE = 'tq-shell-v9-__TQ_BUILD_ID__';
const QURAN_CACHE = 'tq-quran-offline-v1';
const AUDIO_CACHE = 'tq-audio-v1';

const FALLBACK_SHELL_PAGES = [
  '/',
  '/panduan',
  '/tentang',
  '/privacy-policy',
  '/auth/login',
  '/auth/register',
  '/auth/reset-password',
  '/auth/verifikasi',
  '/app',
  '/app/surah',
  '/app/juz',
  '/app/halaman',
  '/app/manzil',
  '/app/ruku',
  '/app/sajda',
  '/app/tajwid',
  '/app/cari',
  '/app/bacaanku',
  '/app/favorit',
  '/app/koleksi',
  '/app/catatan',
  '/app/surah-pilihan',
  '/app/progres',
  '/app/hafalan',
  '/app/sambung-ayat',
  '/app/khataman',
  '/app/khataman/grup',
  '/app/sholat',
  '/app/kiblat',
  '/app/tasbih',
  '/app/asmaul-husna',
  '/app/doa-harian',
  '/app/sholawat',
  '/app/notifikasi',
  '/app/pengaturan',
  '/app/baca/1',
  '/app/halaman/1',
];

const INSTALL_CORE_URLS = [
  '/',
  '/app',
  '/app/surah',
  '/app/baca/1',
  '/app/halaman/1',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/fonts/lpmq.woff2',
  '/fonts/amiri-quran.woff2',
];

let warmingPromise = null;
let lastStatus = {
  running: false,
  phase: 'idle',
  done: 0,
  total: 0,
  surahsCached: 0,
  pagesCached: 0,
  tafsirCached: 0,
  ready: false,
};

async function fetchClean(url) {
  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res || !res.ok) return null;
    if (res.redirected) {
      const buf = await res.arrayBuffer();
      const headers = new Headers(res.headers);
      headers.delete('content-encoding');
      return new Response(buf, { status: 200, statusText: 'OK', headers });
    }
    return res;
  } catch {
    return null;
  }
}

async function cachePutFresh(cache, url) {
  const res = await fetchClean(url);
  if (!res) return false;
  await cache.put(url, res);
  return true;
}

async function cachePutIfMissing(cache, url) {
  const existing = await cache.match(url, { ignoreSearch: true });
  if (existing) return true;
  return cachePutFresh(cache, url);
}

async function cacheBatch(cache, urls, concurrency, onStep, yieldMs = 0) {
  let idx = 0;
  async function worker() {
    while (idx < urls.length) {
      const current = urls[idx++];
      const ok = await cachePutFresh(cache, current).catch(() => false);
      if (onStep) onStep(current, ok);
      if (yieldMs > 0) {
        await new Promise((r) => setTimeout(r, yieldMs));
      }
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, urls.length) }, () => worker());
  await Promise.all(workers);
}

async function broadcastStatus(status) {
  lastStatus = status;
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage({ type: 'TQ_OFFLINE_STATUS', ...status });
  }
}

async function loadManifest() {
  try {
    const res = await fetch('/sw-manifest.json', { cache: 'no-cache' });
    if (res.ok) return await res.json();
  } catch {
    // Fallback when running under `astro dev`
  }
  const surahRange = Array.from({ length: 114 }, (_, i) => i + 1);
  return {
    shellPages: FALLBACK_SHELL_PAGES,
    assets: [
      '/favicon.svg',
      '/manifest.webmanifest',
      '/icons/icon-192.png',
      '/icons/icon-512.png',
      '/fonts/lpmq.woff2',
      '/fonts/amiri-quran.woff2',
    ],
    quranCore: ['/quran/v1/meta.json', ...surahRange.map((id) => `/quran/v1/surah/${id}.json`)],
    quranExtra: [
      '/quran/v1/search/id.json',
      '/quran/v1/search/en.json',
      '/quran/v1/search/ar.json',
      '/quran/v1/search/tr.json',
      ...surahRange.map((id) => `/quran/v1/tajwid/${id}.json`),
    ],
    tafsir: surahRange.map((id) => `/quran/v1/tafsir/${id}.json`),
  };
}

async function countCachedItems() {
  const [shellCache, quranCache] = await Promise.all([
    caches.open(SHELL_CACHE),
    caches.open(QURAN_CACHE),
  ]);
  const [shellKeys, quranKeys] = await Promise.all([shellCache.keys(), quranCache.keys()]);
  let surahsCached = 0;
  let tafsirCached = 0;
  for (const req of quranKeys) {
    const p = new URL(req.url).pathname;
    if (/^\/quran\/v1\/surah\/\d+\.json$/.test(p)) surahsCached++;
    else if (/^\/quran\/v1\/tafsir\/\d+\.json$/.test(p)) tafsirCached++;
  }
  let pagesCached = 0;
  for (const req of shellKeys) {
    const p = new URL(req.url).pathname;
    if (!/\.[a-z0-9]+$/i.test(p)) pagesCached++;
  }
  return { surahsCached, pagesCached, tafsirCached };
}

function warmOfflineCache(options = {}) {
  if (warmingPromise) return warmingPromise;

  warmingPromise = (async () => {
    try {
      const manifest = await loadManifest();
      if (manifest.dev && !options.forceExtra) {
        const counts = await countCachedItems();
        await broadcastStatus({
          running: false,
          phase: 'idle',
          done: 0,
          total: 0,
          surahsCached: counts.surahsCached,
          pagesCached: counts.pagesCached,
          tafsirCached: counts.tafsirCached,
          ready: counts.surahsCached >= 114,
        });
        return;
      }
      const saveData = Boolean(self.navigator?.connection?.saveData) && !options.forceExtra;

      const shellUrls = [...new Set([...(manifest.shellPages || []), ...(manifest.assets || [])])];
      const refreshShell = Boolean(options.forceShell);
      const coreQuran = manifest.quranCore || [];
      const extraQuran = saveData ? [] : manifest.quranExtra || [];
      const tafsirUrls = saveData ? [] : manifest.tafsir || [];
      const total = shellUrls.length + coreQuran.length + extraQuran.length + tafsirUrls.length;
      let done = 0;
      let lastEmit = 0;

      const [shellCache, quranCache] = await Promise.all([
        caches.open(SHELL_CACHE),
        caches.open(QURAN_CACHE),
      ]);
      const [shellKeys, quranKeys] = await Promise.all([shellCache.keys(), quranCache.keys()]);

      const cachedShellPaths = new Set();
      let pagesCached = 0;
      for (const req of shellKeys) {
        const p = new URL(req.url).pathname;
        cachedShellPaths.add(p);
        if (!/\.[a-z0-9]+$/i.test(p)) pagesCached++;
      }

      const cachedQuranPaths = new Set();
      let surahsCached = 0;
      let tafsirCached = 0;
      for (const req of quranKeys) {
        const p = new URL(req.url).pathname;
        cachedQuranPaths.add(p);
        if (/^\/quran\/v1\/surah\/\d+\.json$/.test(p)) surahsCached++;
        else if (/^\/quran\/v1\/tafsir\/\d+\.json$/.test(p)) tafsirCached++;
      }

      const missingShell = refreshShell
        ? shellUrls
        : shellUrls.filter((u) => !cachedShellPaths.has(u));
      const missingCore = coreQuran.filter((u) => !cachedQuranPaths.has(u));
      const missingExtra = extraQuran.filter((u) => !cachedQuranPaths.has(u));
      const missingTafsir = tafsirUrls.filter((u) => !cachedQuranPaths.has(u));
      const totalMissing =
        missingShell.length + missingCore.length + missingExtra.length + missingTafsir.length;

      // Fast path: everything already cached — skip redundant I/O & network checks
      if (totalMissing === 0) {
        await broadcastStatus({
          running: false,
          phase: 'done',
          done: total,
          total,
          surahsCached,
          pagesCached,
          tafsirCached,
          ready: surahsCached >= 114,
        });
        return;
      }

      done = total - totalMissing;
      const bgConcurrency = options.forceExtra ? 4 : 2;
      const bgYield = options.forceExtra ? 0 : 25;

      const emit = async (phase, force = false) => {
        const now = Date.now();
        if (!force && now - lastEmit < 1500) return;
        lastEmit = now;
        await broadcastStatus({
          running: true,
          phase,
          done,
          total,
          surahsCached,
          pagesCached,
          tafsirCached,
          ready: surahsCached >= 114,
        });
      };

      // Stage 1: Missing menu routes & JS/CSS/font bundles
      if (missingShell.length) {
        await emit('shell', true);
        await cacheBatch(
          shellCache,
          missingShell,
          bgConcurrency,
          (url, ok) => {
            done++;
            if (ok && !refreshShell && !/\.[a-z0-9]+$/i.test(url)) pagesCached++;
            emit('shell');
          },
          bgYield
        );
      }

      // Stage 2: Missing meta.json + 114 surahs
      if (missingCore.length) {
        await emit('surah', true);
        await cacheBatch(
          quranCache,
          missingCore,
          bgConcurrency,
          (url, ok) => {
            done++;
            if (ok && /^\/quran\/v1\/surah\/\d+\.json$/.test(url)) surahsCached++;
            emit('surah');
          },
          bgYield
        );
      }

      // Stage 3: Missing search indexes & tajwid markups
      if (missingExtra.length) {
        await emit('extra', true);
        await cacheBatch(
          quranCache,
          missingExtra,
          bgConcurrency,
          () => {
            done++;
            emit('extra');
          },
          bgYield
        );
      }

      // Stage 4: Missing Tafsir Kemenag RI files
      if (missingTafsir.length) {
        await emit('tafsir', true);
        await cacheBatch(
          quranCache,
          missingTafsir,
          bgConcurrency,
          (url, ok) => {
            done++;
            if (ok && /^\/quran\/v1\/tafsir\/\d+\.json$/.test(url)) tafsirCached++;
            emit('tafsir');
          },
          bgYield
        );
      }

      await broadcastStatus({
        running: false,
        phase: 'done',
        done: total,
        total,
        surahsCached,
        pagesCached,
        tafsirCached,
        ready: surahsCached >= 114,
      });
    } catch {
      const counts = await countCachedItems().catch(() => ({
        surahsCached: 0,
        pagesCached: 0,
        tafsirCached: 0,
      }));
      await broadcastStatus({
        running: false,
        phase: 'error',
        done: 0,
        total: 0,
        surahsCached: counts.surahsCached,
        pagesCached: counts.pagesCached,
        tafsirCached: counts.tafsirCached,
        ready: counts.surahsCached >= 114,
      });
    } finally {
      warmingPromise = null;
    }
  })();

  return warmingPromise;
}

function isHtmlPageRequest(request, url) {
  if (url.origin !== self.location.origin) return false;
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  const p = url.pathname;
  if (
    p === '/' ||
    p.startsWith('/app') ||
    p.startsWith('/auth') ||
    p === '/panduan' ||
    p === '/tentang' ||
    p === '/privacy-policy'
  ) {
    return !/\.[a-z0-9]+$/i.test(p);
  }
  return false;
}

async function matchRoute(cache, pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const candidates = clean === '/' ? ['/'] : [pathname, clean, `${clean}/`];
  for (const c of candidates) {
    const hit = await cache.match(c, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
  }
  return null;
}

async function matchDynamicTemplate(cache, pathname) {
  const clean = pathname.replace(/\/+$/, '') || '/';

  // Offline-first synthesis for ANY Surah /app/baca/1..114 from cached /app/baca/1 template
  const surahMatch = clean.match(/^\/app\/baca\/(\d+)$/);
  if (surahMatch) {
    const id = Number(surahMatch[1]);
    if (id >= 1 && id <= 114) {
      const tpl = await matchRoute(cache, '/app/baca/1');
      if (tpl) {
        const html = (await tpl.text())
          .replace(/(&quot;surahId&quot;:\[0,)\d+(\])/g, (_, pre, post) => pre + id + post)
          .replace(/Baca Surah ke-\d+/g, `Baca Surah ke-${id}`);
        return new Response(html, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
    }
  }

  // Offline-first synthesis for ANY Mushaf Page /app/halaman/1..604 from cached /app/halaman/1 template
  const pageMatch = clean.match(/^\/app\/halaman\/(\d+)$/);
  if (pageMatch) {
    const page = Number(pageMatch[1]);
    if (page >= 1 && page <= 604) {
      const tpl = await matchRoute(cache, '/app/halaman/1');
      if (tpl) {
        const html = (await tpl.text())
          .replace(/(&quot;pageNumber&quot;:\[0,)\d+(\])/g, (_, pre, post) => pre + page + post)
          .replace(/Halaman \d+ Mushaf/g, `Halaman ${page} Mushaf`);
        return new Response(html, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
    }
  }

  return null;
}

async function migratePreviousShellCaches() {
  const target = await caches.open(SHELL_CACHE);
  const names = (await caches.keys()).filter(
    (name) => name.startsWith('tq-shell-') && name !== SHELL_CACHE
  );
  for (const name of names) {
    const source = await caches.open(name);
    const requests = await source.keys();
    for (const request of requests) {
      const existing = await target.match(request, { ignoreSearch: true });
      if (existing) continue;
      const response = await source.match(request, { ignoreSearch: true });
      if (response) await target.put(request, response.clone()).catch(() => {});
    }
  }
}

async function deletePreviousShellCaches() {
  const names = (await caches.keys()).filter(
    (name) => name.startsWith('tq-shell-') && name !== SHELL_CACHE
  );
  await Promise.all(names.map((name) => caches.delete(name)));
}

async function deleteUnrelatedCaches() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter(
        (name) =>
          name !== QURAN_CACHE && name !== AUDIO_CACHE && !name.startsWith('tq-shell-')
      )
      .map((name) => caches.delete(name))
  );
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    (async () => {
      const [shellCache, quranCache] = await Promise.all([
        caches.open(SHELL_CACHE),
        caches.open(QURAN_CACHE),
      ]);
      await Promise.all([
        cacheBatch(shellCache, INSTALL_CORE_URLS, 4),
        cachePutIfMissing(quranCache, '/quran/v1/meta.json'),
      ]);
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      await migratePreviousShellCaches().catch(() => {});
      await deletePreviousShellCaches().catch(() => {});
      await deleteUnrelatedCaches().catch(() => {});
      await self.clients.claim();
      await warmOfflineCache({ forceShell: true });
    })()
  );
});

self.addEventListener('message', (event) => {
  const msg = event.data;
  if (!msg || typeof msg !== 'object') return;
  if (msg.type === 'TQ_WARM_OFFLINE') {
    event.waitUntil(warmOfflineCache({ forceExtra: Boolean(msg.forceExtra) }));
  } else if (msg.type === 'TQ_GET_OFFLINE_STATUS') {
    event.waitUntil(
      countCachedItems().then((counts) => {
        const payload = {
          ...lastStatus,
          surahsCached: counts.surahsCached,
          pagesCached: counts.pagesCached,
          tafsirCached: counts.tafsirCached,
          ready: counts.surahsCached >= 114,
        };
        event.source?.postMessage?.({ type: 'TQ_OFFLINE_STATUS', ...payload });
      })
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Never intercept Vite dev internals or the manifest probe
  if (
    url.origin === self.location.origin &&
    (url.pathname === '/sw-manifest.json' ||
      url.pathname.startsWith('/@vite') ||
      url.pathname.startsWith('/@id') ||
      url.pathname.startsWith('/@fs') ||
      url.pathname.startsWith('/src/') ||
      url.pathname.startsWith('/node_modules/'))
  ) {
    return;
  }

  // 1. Quran JSON data (meta, 114 surahs, 4 search indexes, 114 tajwid, 114 tafsir): strict Cache-First
  if (url.origin === self.location.origin && url.pathname.startsWith('/quran/v1/')) {
    event.respondWith(
      caches.open(QURAN_CACHE).then(async (cache) => {
        const hit = await cache.match(request, { ignoreSearch: true });
        if (hit) return hit;
        try {
          const res = await fetch(request);
          if (res.ok) {
            cache.put(request, res.clone()).catch(() => {});
          }
          return res;
        } catch {
          return new Response(JSON.stringify({ error: 'offline' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
          });
        }
      })
    );
    return;
  }

  // 2. Audio CDN: Cache-First from offline audio cache
  if (url.hostname === 'cdn.islamic.network' || url.hostname === 'cdn.alquran.cloud') {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
        if (hit) return hit;
        try {
          return await fetch(request);
        } catch {
          return new Response('', { status: 503, statusText: 'Offline' });
        }
      })
    );
    return;
  }

  // 3. Same-origin static assets (hashed JS/CSS bundles, fonts, icons): strict Cache-First
  if (
    url.origin === self.location.origin &&
    (url.pathname.startsWith('/_astro/') ||
      url.pathname.startsWith('/fonts/') ||
      url.pathname.startsWith('/icons/') ||
      url.pathname === '/favicon.svg' ||
      url.pathname === '/manifest.webmanifest')
  ) {
    event.respondWith(
      caches.open(SHELL_CACHE).then(async (cache) => {
        // Assets are precached by the service worker without an Origin header, while
        // module-script requests send one (Vary: Origin). Astro retries add ?astro-retry.
        // Ignore both so precached chunks remain usable on the first offline cold start.
        const hit = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
        if (hit) return hit;
        try {
          const res = await fetch(request);
          if (res.ok) {
            cache.put(request, res.clone()).catch(() => {});
          }
          return res;
        } catch {
          return new Response('', { status: 503, statusText: 'Offline' });
        }
      })
    );
    return;
  }

  // 4. Same-origin HTML pages (browser navigation & Astro ClientRouter):
  // TRUE OFFLINE-FIRST -> serve immediately from cache (or synthesized surah/page template)
  // and refresh static shell quietly in the background when online!
  if (isHtmlPageRequest(request, url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(SHELL_CACHE);
        const clean = url.pathname.replace(/\/+$/, '') || '/';
        const isDynamicSurah = /^\/app\/baca\/(\d+)$/.test(clean) && clean !== '/app/baca/1';
        const isDynamicPage = /^\/app\/halaman\/(\d+)$/.test(clean) && clean !== '/app/halaman/1';

        const cachedExact = await matchRoute(cache, url.pathname);
        if (cachedExact) {
          // Stale-while-revalidate quietly in background (never blocks offline or flaky networks!)
          event.waitUntil(
            fetchClean(clean)
              .then((fresh) => {
                if (fresh) return cache.put(clean, fresh);
              })
              .catch(() => {})
          );
          return cachedExact;
        }

        // Instant offline-first template synthesis for /app/baca/2..114 and /app/halaman/2..604
        const dynamicTpl = await matchDynamicTemplate(cache, url.pathname);
        if (dynamicTpl) {
          return dynamicTpl;
        }

        // First-ever uncached visit: fetch from network and cache clean response.
        // Return real HTTP errors (404/500) while online instead of masking them with
        // the app shell. The offline fallback is only used when the network fails.
        try {
          const res = await fetch(request.url, { redirect: 'follow' });
          if (res) {
            if (!res.ok) return res;
            let cacheable = res;
            if (res.redirected) {
              const buf = await res.arrayBuffer();
              const headers = new Headers(res.headers);
              headers.delete('content-encoding');
              cacheable = new Response(buf, { status: 200, statusText: 'OK', headers });
            }
            if (!isDynamicSurah && !isDynamicPage) {
              cache.put(clean, cacheable.clone()).catch(() => {});
            }
            return cacheable;
          }
        } catch {
          // Network failed -> offline fallback below
        }

        // Only known shell routes get the cached app shell offline. Unknown URLs
        // must not silently render the dashboard at the wrong address.
        const isKnownShell =
          FALLBACK_SHELL_PAGES.includes(clean) || isDynamicSurah || isDynamicPage;
        if (isKnownShell) {
          const fallback = (await matchRoute(cache, '/app')) || (await matchRoute(cache, '/'));
          if (fallback) return fallback;
        }

        return new Response('Offline — buka aplikasi sekali saat terhubung internet untuk menyimpan data.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        });
      })()
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = event.notification.data?.url || '/app';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) {
          client.navigate(target);
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});

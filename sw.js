/* TGAT1 English Studio v58.0.0 offline service worker.
   หลักการ: (1) ไฟล์แกน (CORE) ต้องแคชครบ ไม่งั้นไม่ติดตั้ง — กันแอปขึ้นไปแล้วออฟไลน์ใช้ไม่ได้
           (2) ไฟล์ประกอบ (ไอคอน, chunk เสริม) แคชแบบ best-effort ไม่ล้มทั้งการติดตั้ง
           (3) เปิดหน้าเว็บ: ใช้เน็ตก่อน แต่ถ้าเน็ตช้าเกิน NAV_TIMEOUT หรือล่ม ให้ใช้แคชทันที */
'use strict';
const APP_VERSION = 'v58.0.0';   /* ที่เดียวที่กำหนดเวอร์ชัน — ตรวจความตรงกันทุกไฟล์ผ่าน tests/000-static-contract.mjs */
const CACHE_NAME = 'tgat1-studio-' + APP_VERSION;
const APP_SHELL = [
  './', './index.html', './bundle.css', './shell/boot-hooks.js', './shell/delegate.js', './shell/render-bus.js', './shell/core-platform.js',
  './skins/skin-boot.js', './skins/skin.js', './layout/layout.js', './custom/custom.js', './home/home.js', './polish/polish.js', './learn/generate.js', './learn/answer-fx.js', './games/reply-rush.js', './games/more-games.js', './games/word-sprint.js', './shell/shell.js', './shell/motion.js', './shell/sounds.js', './sounds/ok.wav', './sounds/bad.wav', './sounds/done.wav', './sounds/tap.wav', './learn/audio-plus.js', './learn/word-tap.js', './learn/word-pics-data.js', './learn/word-pics.js', './learn/word-photos.js', './learn/mistake-box.js', './learn/fsrs.js', './learn/choice-elim.js', './learn/pacing-coach.js', './learn/grammar-mastery.js', './learn/grammar-extra.js', './learn/hub-optimizer.js', './learn/hub-science.js', './learn/hub-labs.js', './learn/speaking-30d-pack.js', './learn/hub-curriculum-v57.js', './learn/hub-v57-ui.js', './learn/exam-pack-v56.js', './learn/content-v58-pack.js', './learn/human-craft.js', './learn/v59-polish-pack.js', './learn/v60-core-fixes.js', './learn/v60-study-ui.js', './learn/v65-curriculum-exam.js', './learn/v65-vocab-games-labs.js', './learn/hub-minigames-30d.js', './learn/hub-autopilot-30d.js', './learn/v63-tablet-ultra.js', './learn/speaking-trainer.js', './learn/studio-core-logic.js', './learn/island-hud.js', './learn/explain-format.js', './learn/ai-agent-core.js', './learn/ask-ai.js', './pics/00a9.webp', './pics/1f300.webp', './pics/1f309.webp', './pics/1f30b.webp', './pics/1f30f.webp', './pics/1f319.webp', './pics/1f31e.webp', './pics/1f327.webp', './pics/1f333.webp', './pics/1f33c.webp', './pics/1f343.webp', './pics/1f34e.webp', './pics/1f356.webp', './pics/1f35a.webp', './pics/1f35e.webp', './pics/1f370.webp', './pics/1f375.webp', './pics/1f381.webp', './pics/1f389.webp', './pics/1f392.webp', './pics/1f393.webp', './pics/1f39f.webp', './pics/1f3a9.webp', './pics/1f3ab.webp', './pics/1f3b5.webp', './pics/1f3b8.webp', './pics/1f3be.webp', './pics/1f3c0.webp', './pics/1f3ca.webp', './pics/1f3d0.webp', './pics/1f3d6.webp', './pics/1f3d9.webp', './pics/1f3dc.webp', './pics/1f3dd.webp', './pics/1f3e0.webp', './pics/1f3e1.webp', './pics/1f3e5.webp', './pics/1f3e6.webp', './pics/1f3e8.webp', './pics/1f3ea.webp', './pics/1f3eb.webp', './pics/1f3f8.webp', './pics/1f41f.webp', './pics/1f455.webp', './pics/1f456.webp', './pics/1f457.webp', './pics/1f45c.webp', './pics/1f468.webp', './pics/1f48a.webp', './pics/1f4a1.webp', './pics/1f4a7.webp', './pics/1f4b0.webp', './pics/1f4b5.webp', './pics/1f4bb.webp', './pics/1f4c8.webp', './pics/1f4d6.webp', './pics/1f4e7.webp', './pics/1f4f0.webp', './pics/1f4f1.webp', './pics/1f4f7.webp', './pics/1f4f9.webp', './pics/1f4fa.webp', './pics/1f4fb.webp', './pics/1f50b.webp', './pics/1f510.webp', './pics/1f511.webp', './pics/1f525.webp', './pics/1f52c.webp', './pics/1f58a.webp', './pics/1f5e3.webp', './pics/1f620.webp', './pics/1f622.webp', './pics/1f629.webp', './pics/1f634.webp', './pics/1f686.webp', './pics/1f689.webp', './pics/1f68c.webp', './pics/1f693.webp', './pics/1f695.webp', './pics/1f697.webp', './pics/1f69a.webp', './pics/1f6a6.webp', './pics/1f6aa.webp', './pics/1f6b2.webp', './pics/1f6b6.webp', './pics/1f6c2.webp', './pics/1f6d1.webp', './pics/1f6df.webp', './pics/1f6e1.webp', './pics/1f6e3.webp', './pics/1f6eb.webp', './pics/1f6ec.webp', './pics/1f944.webp', './pics/1f945.webp', './pics/1f955.webp', './pics/1f95a.webp', './pics/1f95b.webp', './pics/1f97c.webp', './pics/1f98e.webp', './pics/1f9a0.webp', './pics/1f9c0.webp', './pics/1f9c2.webp', './pics/1f9d1.webp', './pics/1f9e3.webp', './pics/1f9e5.webp', './pics/1f9ea.webp', './pics/1f9ec.webp', './pics/1f9f0.webp', './pics/1f9f3.webp', './pics/1f9fa.webp', './pics/1f9fe.webp', './pics/1fa91.webp', './pics/1fa96.webp', './pics/1fa9a.webp', './pics/1fa9f.webp', './pics/1faa0.webp', './pics/1faa5.webp', './pics/1faa7.webp', './pics/1fab4.webp', './pics/1fad6.webp', './pics/2601.webp', './pics/2614.webp', './pics/2615.webp', './pics/267b.webp', './pics/2692.webp', './pics/2696.webp', './pics/26a1.webp', './pics/26bd.webp', './pics/26be.webp', './pics/26f0.webp', './pics/26f5.webp', './pics/2708.webp', './pics/270d.webp', './pics/270f.webp', './pics/2744.webp', './pics/2b50.webp', './fonts/ibm-plex-sans-thai-looped-400-thai.woff2', './fonts/ibm-plex-sans-thai-looped-600-thai.woff2',   './icons/icons.js', './ui-nav.js', './app.js', './core/stability-srs.js', './core/grammar-reading-engine.js', './core/practice-hardening.js', './core/content-audio-lab.js', './data.js',
  './quality.js', './premium.js', './learning-hub.js', './learning-hub-curriculum.js', './learning-hub-data.js', './learning-path-data.js', './speaking-idioms.js', './reading-extended.js', './structure-extra.js', './sight-context.js',
  './manifest.webmanifest', './icon-192.png', './icon-512.png', './screenshot-wide.png', './screenshot-narrow.png',
  './icon-maskable-192.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './data-senses.js',
  './fonts/fonts.css', './fonts/noto-serif-thai-700-thai.woff2', './fonts/noto-serif-thai-700-latin.woff2', './fonts/instrument-serif-400-latin.woff2',
  './fonts/archivo-800-latin.woff2',
  './fonts/ibm-plex-sans-thai-400-thai.woff2', './fonts/ibm-plex-sans-thai-400-latin.woff2',
  './fonts/ibm-plex-sans-thai-500-thai.woff2', './fonts/ibm-plex-sans-thai-500-latin.woff2',
  './fonts/ibm-plex-sans-thai-600-thai.woff2', './fonts/ibm-plex-sans-thai-600-latin.woff2',
  './fonts/ibm-plex-sans-thai-700-thai.woff2', './fonts/ibm-plex-sans-thai-700-latin.woff2'
];
/* ไฟล์ที่ถ้าขาดแล้วแอปใช้งานไม่ได้ — ต้องแคชสำเร็จทุกไฟล์ก่อนติดตั้ง */
const CORE = [
  './', './index.html', './bundle.css', './shell/boot-hooks.js', './shell/delegate.js', './shell/render-bus.js', './shell/core-platform.js',
  './skins/skin-boot.js', './skins/skin.js', './layout/layout.js', './custom/custom.js', './home/home.js', './polish/polish.js', './learn/generate.js', './learn/answer-fx.js', './games/reply-rush.js', './games/more-games.js', './games/word-sprint.js', './shell/shell.js', './shell/motion.js', './shell/sounds.js', './sounds/ok.wav', './sounds/bad.wav', './sounds/done.wav', './sounds/tap.wav', './learn/audio-plus.js', './learn/word-tap.js', './learn/word-pics-data.js', './learn/word-pics.js', './learn/word-photos.js', './learn/mistake-box.js', './learn/fsrs.js', './learn/choice-elim.js', './learn/pacing-coach.js', './learn/grammar-mastery.js', './learn/grammar-extra.js', './learn/hub-optimizer.js', './learn/hub-science.js', './learn/hub-labs.js', './learn/speaking-30d-pack.js', './learn/hub-curriculum-v57.js', './learn/hub-v57-ui.js', './learn/exam-pack-v56.js', './learn/content-v58-pack.js', './learn/human-craft.js', './learn/v59-polish-pack.js', './learn/v60-core-fixes.js', './learn/v60-study-ui.js', './learn/v65-curriculum-exam.js', './learn/v65-vocab-games-labs.js', './learn/hub-minigames-30d.js', './learn/hub-autopilot-30d.js', './learn/v63-tablet-ultra.js', './learn/speaking-trainer.js', './learn/studio-core-logic.js', './learn/island-hud.js', './learn/explain-format.js', './learn/ai-agent-core.js', './learn/ask-ai.js',   './icons/icons.js', './ui-nav.js', './app.js', './core/stability-srs.js', './core/grammar-reading-engine.js', './core/practice-hardening.js', './core/content-audio-lab.js', './data.js',
  './quality.js', './premium.js', './learning-hub.js', './learning-hub-curriculum.js', './learning-hub-data.js', './learning-path-data.js', './speaking-idioms.js', './reading-extended.js', './structure-extra.js', './sight-context.js',
  './manifest.webmanifest',
  './data-senses.js',
  './fonts/fonts.css', './fonts/noto-serif-thai-700-thai.woff2', './fonts/noto-serif-thai-700-latin.woff2', './fonts/instrument-serif-400-latin.woff2',
  './fonts/archivo-800-latin.woff2',
  './fonts/ibm-plex-sans-thai-400-thai.woff2', './fonts/ibm-plex-sans-thai-400-latin.woff2',
  './fonts/ibm-plex-sans-thai-500-thai.woff2', './fonts/ibm-plex-sans-thai-500-latin.woff2',
  './fonts/ibm-plex-sans-thai-600-thai.woff2', './fonts/ibm-plex-sans-thai-600-latin.woff2',
  './fonts/ibm-plex-sans-thai-700-thai.woff2', './fonts/ibm-plex-sans-thai-700-latin.woff2'
];
const LAZY_CHUNKS = ['./data-vault.js', './data-vocab.js'];
/* เปิดช่องให้เทสต์กำหนดเวลาได้ (self.__TGAT1_NAV_TIMEOUT_MS) ค่าใช้งานจริงคือ 3500 ms */
const NAV_TIMEOUT = (self.__TGAT1_NAV_TIMEOUT_MS | 0) || 3500;

const cleanUrl = url => { const u = new URL(url, self.location.href); u.search = ''; u.hash = ''; return u.href; };
const isAppEntry = url => { const scope = new URL(self.registration.scope); return url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html'; };
function fresh(url) { return new Request(url, { cache: 'reload' }); }

/* คืนค่า promise ที่ resolve เป็น value หรือ null เมื่อเกินเวลา (ไม่ reject) */
function withTimeout(promise, ms) {
  return new Promise(resolve => {
    let settled = false;
    const timer = setTimeout(() => { if (settled) return; settled = true; resolve(null); }, ms);
    Promise.resolve(promise).then(value => {
      if (settled) return; settled = true; clearTimeout(timer); resolve(value);
    }, () => {
      if (settled) return; settled = true; clearTimeout(timer); resolve(null);
    });
  });
}

/* แคชไฟล์เดียว: คืน 'ok' | 'rejected' และไม่ทำให้ทั้งชุดล้ม */
function cacheOne(cache, url) {
  return fetch(fresh(url)).then(response => {
    if (!response || !response.ok) throw new Error('HTTP ' + (response ? response.status : '0') + ' ' + url);
    return cache.put(url, response);
  }).then(() => 'ok', () => 'rejected');
}

self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE_NAME).then(cache =>
    Promise.all(APP_SHELL.map(url => cacheOne(cache, url))).then(states => {
      const failed = APP_SHELL.filter((url, i) => states[i] !== 'ok');
      const missingCore = CORE.filter(url => failed.indexOf(url) >= 0);
      if (missingCore.length) throw new Error('core asset missing: ' + missingCore.join(', '));
      if (failed.length) console.warn('[sw] optional asset skipped: ' + failed.join(', '));
      return Promise.allSettled(LAZY_CHUNKS.map(url => fetch(fresh(url)).then(
        response => (response && response.ok ? cache.put(url, response) : undefined),
        () => undefined
      )));
    })
  )
));

self.addEventListener('message', event => { if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('tgat1-studio-') && k !== CACHE_NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    if (url.searchParams.has('nosw')) return;           /* ?nosw=1 = ปิด SW สำหรับการทดสอบ */
    event.respondWith((async () => {
      const cached = await caches.match('./index.html');
      const network = await withTimeout(fetch(req), NAV_TIMEOUT);
      if (network && network.ok) {
        if (isAppEntry(url)) {
          const copy = network.clone();
          caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy)).catch(() => {});
        }
        return network;
      }
      if (cached) return cached;
      if (network) return network;
      return new Response(
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<body style="font-family:system-ui;padding:24px;line-height:1.6"><h1>ออฟไลน์อยู่</h1>' +
        '<p>ยังไม่มีข้อมูลแอปในเครื่องนี้ การเปิดครั้งแรกต้องต่ออินเทอร์เน็ตหนึ่งครั้ง หลังจากนั้นใช้แบบออฟไลน์ได้</p></body>',
        { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } }
      );
    })());
    return;
  }

  const key = cleanUrl(req.url);

  /* cache-first สำหรับสื่อคงที่ตามเวอร์ชัน (ฟอนต์ รูป เสียง): โหลด 0ms แม้เน็ตมือถือสะดุด
     เปลี่ยนเวอร์ชันแล้ว CACHE_NAME จะล้างแคชเก่าให้อัตโนมัติตอน activate */
  if (/\.(?:woff2|webp|png|wav)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cached = (await caches.match(req)) || (await caches.match(key));
      if (cached) return cached;
      try {
        const network = await fetch(req);
        if (network && network.ok) {
          const copy = network.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(key, copy)).catch(() => {});
        }
        return network;
      } catch (e) {
        return Response.error();
      }
    })());
    return;
  }

  /* network-first สำหรับไฟล์โค้ด/สไตล์ (.html/.js/.css): ออนไลน์ต้องได้ไฟล์ใหม่เสมอ, ออฟไลน์ค่อยใช้แคช */
  event.respondWith((async () => {
    try {
      const network = await withTimeout(fetch(req), NAV_TIMEOUT);
      if (network && network.ok) {
        const copy = network.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(key, copy)).catch(() => {});
        return network;
      }
      if (network) return network;                      /* 4xx/5xx: ปล่อยตามจริง */
      const cached = (await caches.match(req)) || (await caches.match(key));
      return cached || Response.error();
    } catch (e) {
      const cached = (await caches.match(req)) || (await caches.match(key));
      return cached || Response.error();
    }
  })());
});

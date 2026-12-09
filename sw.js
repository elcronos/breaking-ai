/* Breaking AI service worker: keeps the deck on this browser so it also opens offline (venue wifi).
   build.py fills VERSION and ASSETS. Files under a/ carry a content hash in their name, so a saved copy never goes stale.
   The page itself (index.html) is network-first: online you always get the latest push; offline, or if the network
   takes more than 2.5 s, you get the copy saved last time. */
const VERSION = 'e1fe521be161';
const ASSETS = ["a/3d/invisible_still.397704e9de.jpg", "a/3d/lidar_scene.0215306e7b.json", "a/3d/scene_invisible.17f2550b52.json", "a/3d/scene_nes.33efb74b7b.json", "a/3d/scene_pixels.76d228e66c.json", "a/3d/scene_song.ba40824e5b.json", "a/3d/scene_stop.82dca594cb.json", "a/3d/scene_surgery.bcb72e5208.json", "a/3d/scene_twin.bd31170be1.json", "a/3d/surgery_still.81cd67d46e.jpg", "a/clean/pill_adv.89d2cb640b.png", "a/clean/pill_orig.e710ff7b64.png", "a/clean/pill_signal.9343c749bd.png", "a/fonts/jetbrainsmono-cyrillic-ext.5562e9683b.woff2", "a/fonts/jetbrainsmono-cyrillic.676ac43d85.woff2", "a/fonts/jetbrainsmono-greek.4a2cce2eb4.woff2", "a/fonts/jetbrainsmono-latin-ext.7eed183e41.woff2", "a/fonts/jetbrainsmono-latin.340e696a95.woff2", "a/fonts/jetbrainsmono-vietnamese.3d2f77ff59.woff2", "a/fonts/schibstedgrotesk-latin-ext.cf22582e1b.woff2", "a/fonts/schibstedgrotesk-latin.f25c0b730a.woff2", "a/illus/plain_box_road.90e1752b74.jpg", "a/parcel/dented.d8ad433d9c.jpg", "a/parcel/intact.1bddbdd0b2.jpg", "a/parcel/st_care.f0483eeaf1.png", "a/parcel/st_crushed.1927c89a6f.png", "a/parcel/st_damaged.f80088e4bd.png", "a/parcel/st_dented.5f8a5239d6.png", "a/parcel/st_fragile.7a919fd528.png", "a/parcel/st_torn.79b201e3cf.png", "a/pptx/adv_panda.0f1cf895b2.png", "a/real/aws_logo_white.13f40752ec.svg", "a/real/cao_lidar_adv.2d1feaaf3c.jpg", "a/real/cao_object.1916639026.jpg", "a/real/case_arxiv_study.161ed4066e.jpg", "a/real/case_google_papers.209f95c0be.jpg", "a/real/case_guardian.b91bbdf036.jpg", "a/real/case_paper_after.5272ea7662.jpg", "a/real/case_paper_before.0401cffc4b.jpg", "a/real/cv_news_entrepreneur.b1d4465f96.jpg", "a/real/cv_weak.e50ee69270.png", "a/real/cv_weak_hidden.7e188e9449.png", "a/real/eykholt_stop.956f6fd085.jpg", "a/real/f117_nighthawk.d63d65e118.jpg", "a/real/hollander_aerial_patch.5ad05b1bda.png", "a/real/nightshade_anchor_cat.a282c2a1d8.png", "a/real/nightshade_car_0.74bb187307.jpg", "a/real/nightshade_car_100.377319ac57.jpg", "a/real/nightshade_car_300.a8451afa7f.jpg", "a/real/nightshade_car_50.86d85afa98.jpg", "a/real/nightshade_dog_0.990254529a.jpg", "a/real/nightshade_dog_100.f4baf41e40.jpg", "a/real/nightshade_dog_300.b6f6a74efb.jpg", "a/real/nightshade_dog_50.1fd0d6f1ee.jpg", "a/real/nightshade_poison_dog.990ba9232c.png", "a/real/nightshade_poison_portrait.20ec8d1d11.png", "a/real/nightshade_poison_puppy.53ad5efa46.png", "a/real/nightshade_stop_0.da91829d86.jpg", "a/real/nightshade_stop_100.abbca35e3c.jpg", "a/real/nightshade_stop_300.4590d5105b.jpg", "a/real/nightshade_stop_50.d53b28edaa.jpg", "a/real/pestana_aircraft_kite.b3f6f04e10.png", "a/real/pestana_tank_ostrich.d015ec2904.png", "a/real/pixels_clean.9dd034bd01.png", "a/real/shirts_store.ac4f8d8d36.jpg", "a/real/xu_tshirt.aba72a7e75.jpg", "a/real/zhang_dolphin_kit.d29c249187.jpg", "a/shots/carlini_memorization.b2d3ff293a.png", "a/shots/linkedin_message.b8c9fcda40.png", "a/shots/linkedin_profile.0a2b6ae8e5.png", "a/shots/mem_pair.ac9b8cb8bb.png", "a/three.min.7a7802bf4f.js"];
const CACHE = 'breaking-ai-' + VERSION;
const ROOT = new URL('./', self.registration.scope).pathname;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(['./'].concat(ASSETS).map(async u => {
      const req = new Request(u);
      if (u !== './') { const hit = await caches.match(req, { ignoreVary: true }); if (hit) return c.put(req, hit); }   // saved by an older version
      const r = await fetch(req, u === './' ? { cache: 'no-cache' } : {});
      if (r.ok) await c.put(req, r);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('breaking-ai-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    if (url.pathname !== ROOT && url.pathname !== ROOT + 'index.html') return;      // only the deck page; the standalone file passes through
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const net = fetch(req).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
      const saved = await c.match('./', { ignoreVary: true });
      if (!saved) return net;
      return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(() => r(saved), 2500))]);
    })());
    return;
  }
  if (url.pathname.startsWith(ROOT + 'a/')) {
    e.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return r;
    })));
  }
});

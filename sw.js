/* خدمة العمل أوفلاين — غيّر رقم النسخة مع كل تحديث مهم */
const CACHE = 'mohamed-site-v121';
const CORE = [
  "./",
  "./index.html",
  "./subjects.html",
  "./labs.html",
  "./labs/genetics-videos.html",
  "./labs/genetics-questions.html",
  "./labs/genetics.html",
  "./labs/chemistry.html",
  "./labs/botany.html",
  "./labs/zatona-botany.html",
  "./assets/media/labs/zatona-botany.pdf",
  "./labs/rural-society.html",
  "./labs/rural-society-zatona.html",
  "./labs/zatona-genetics.html",
  "./assets/media/labs/zatona-genetics.pdf",
  "./assets/media/docs/rural-society/zatona-rural-practical.pdf",
  "./quizzes.html",
  "./cards.html",
  "./mistakes.html",
  "./glossary.html",
  "./plan.html",
  "./about.html",
  "./subjects/management.html",
  "./subjects/genetics.html",
  "./subjects/chemistry.html",
  "./subjects/botany.html",
  "./subjects/english.html",
  "./subjects/rural-society.html",
  "./subjects/communication.html",
  "./quizzes/management.html",
  "./quizzes/management-old.html",
  "./quizzes/management-model.html",
  "./quizzes/genetics.html",
  "./quizzes/chemistry.html",
  "./quizzes/botany.html",
  "./quizzes/english.html",
  "./quizzes/rural-society.html",
  "./quizzes/communication.html",
  "./assets/css/style.css",
  "./assets/css/fonts.css",
  "./assets/css/bank.css",
  "./assets/js/main.js",
  "./assets/js/features.js",
  "./assets/js/search-index.js",
  "./assets/data/config.js",
  "./assets/data/cards.js",
  "./assets/data/glossary.js",
  "./assets/img/favicon.svg",
  "./assets/data/quizzes/management-marwa.js",
  "./assets/data/quizzes/management.js",
  "./assets/data/quizzes/genetics.js",
  "./assets/data/quizzes/chemistry.js",
  "./assets/data/quizzes/botany.js",
  "./assets/data/quizzes/english.js",
  "./assets/data/quizzes/rural-society.js",
  "./assets/data/quizzes/rural-society-practicals-5-8.js",
  "./labs/genetics-practical-questions.html",
  "./assets/data/quizzes/genetics-practical.js",
  "./assets/media/quizzes/genetics-practical/p01.jpg",
  "./assets/media/quizzes/genetics-practical/p02.jpg",
  "./assets/media/quizzes/genetics-practical/p03.jpg",
  "./assets/media/quizzes/genetics-practical/p04.jpg",
  "./assets/media/quizzes/genetics-practical/p05.jpg",
  "./assets/media/quizzes/genetics-practical/p06.jpg",
  "./assets/media/quizzes/genetics-practical/p07.jpg",
  "./assets/media/quizzes/genetics-practical/p08.jpg",
  "./assets/media/quizzes/genetics-practical/p09.jpg",
  "./assets/media/quizzes/genetics-practical/p10.jpg",
  "./assets/media/quizzes/genetics-practical/p11.jpg",
  "./assets/media/quizzes/genetics-practical/p12.jpg",

  "./assets/data/quizzes/communication.js",
  "./assets/data/quizzes/communication-bank.js",
  "./assets/js/bank.js",
  "./assets/media/docs/communication/bank-tawasol.pdf",
  "./assets/img/subjects/management.webp",
  "./assets/img/subjects/genetics.webp",
  "./assets/img/subjects/chemistry.webp",
  "./assets/img/subjects/botany.webp",
  "./assets/img/subjects/english.webp",
  "./assets/img/subjects/rural-society.webp",
  "./assets/img/subjects/communication.webp",
  "./assets/img/subjects/cover-rural-society.jpg",
  "./assets/img/subjects/cover-english.jpg",
  "./assets/img/subjects/cover-botany.jpg",
  "./assets/img/subjects/cover-genetics.jpg",
  "./assets/img/subjects/cover-management.jpg",
  "./assets/img/subjects/cover-chemistry.jpg",
  "./assets/img/subjects/cover-communication.jpg"
];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).catch(() => {})));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)); return r; })
      .catch(() => caches.match(req).then(m => m || caches.match('./index.html'))));
    return;
  }
  if (url.pathname.endsWith('.js') || url.pathname.endsWith('.css')) {
    // Revalidate against the network even when the browser HTTP cache has a copy.
    const fresh = fetch(req, { cache: 'no-cache' });
    e.waitUntil(fresh.then(r => {
      if (!r.ok) return;
      const copy = r.clone();
      return caches.open(CACHE).then(c => c.put(req, copy));
    }).catch(() => {}));
    e.respondWith(fresh.catch(async error => {
      const cached = await (await caches.open(CACHE)).match(req);
      if (cached) return cached;
      throw error;
    }));
    return;
  }
  e.respondWith(caches.match(req).then(m => m || fetch(req).then(r => {
    if (r.ok && (url.pathname.endsWith('.svg') || url.pathname.endsWith('.webp') || url.pathname.endsWith('.png') || url.pathname.endsWith('.jpg'))) {
      const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp));
    }
    return r;
  })));
});

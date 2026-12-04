/* Кеш апки: сторінка, силуети й шрифти відкриваються з телефона миттєво, свіжа версія тягнеться у фоні.
   Дані тренувань сюди не потрапляють — вони йдуть у таблицю через Apps Script. */
var CACHE = 'gym-5a5afa84ef';
var FILES = ['app.html', 'bodies.js', 'config.js'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k.indexOf('gym-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  var font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  var demo = url.hostname === 'raw.githubusercontent.com';
  if (url.origin !== location.origin && !font && !demo) return;   // запити до таблиці (script.google.com) — завжди в мережу
  var page = e.request.mode === 'navigate';
  if (page && !/\/app\.html$/.test(url.pathname)) return;
  var key = page ? 'app.html' : e.request;
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(key, { ignoreSearch: page }).then(function(hit){
      var net = fetch(e.request).then(function(r){ if (r && (r.ok || r.type === 'opaque')) c.put(key, r.clone()); return r; });
      if (hit){ e.waitUntil(net.catch(function(){})); return hit; }   // з кешу одразу, оновлення — у фоні
      return net;
    });
  }));
});

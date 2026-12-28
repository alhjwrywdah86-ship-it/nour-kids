var C = "nour-v3";
var PRECACHE = ["./", "./index.html", "./manifest.json", "./privacy.html", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(C).then(function (c) {
      return Promise.all(
        PRECACHE.map(function (u) {
          return c.add(u).catch(function () {});
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (k) {
      return Promise.all(
        k
          .filter(function (n) {
            return n !== C && n.indexOf("nour-quran-") !== 0;
          })
          .map(function (n) {
            return caches.delete(n);
          })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;

  if (r.mode === "navigate") {
    e.respondWith(
      fetch(r)
        .then(function (res) {
          var cp = res.clone();
          caches.open(C).then(function (c) {
            c.put(r, cp);
          });
          return res;
        })
        .catch(function () {
          return caches.match(r).then(function (m) {
            return m || caches.match("./index.html");
          });
        })
    );
    return;
  }

  var url = new URL(r.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(r).then(function (m) {
      if (m) return m;
      return fetch(r).then(function (res) {
        if (res.ok) {
          var cp = res.clone();
          caches.open(C).then(function (c) {
            c.put(r, cp);
          });
        }
        return res;
      });
    })
  );
});

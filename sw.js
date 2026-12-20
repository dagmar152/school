"use strict";

const prefix = `astro-dinos:${self.registration.scope}:`;
const version = `${prefix}2`;
const shell = [
  "./index.html", "./game.css", "./questions.js", "./game.js", "./hero.webp",
  "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"
];
const assetURLs = new Set(shell.map(path => new URL(path, self.registration.scope).href));

self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== version).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const gamePage = url.origin === scope.origin && (url.pathname === scope.pathname || url.pathname === `${scope.pathname}index.html`);
  if (request.mode === "navigate" && gamePage) {
    event.respondWith(caches.open(version).then(cache => cache.match("./index.html")).then(cached => cached || fetch(request)));
  } else if (assetURLs.has(request.url)) {
    event.respondWith(caches.open(version).then(cache => cache.match(request)).then(cached => cached || fetch(request)));
  }
});

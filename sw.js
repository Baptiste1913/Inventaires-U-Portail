// Remplacement du service worker de l’ancienne application web sur le même domaine.
// Le portail n’enregistre aucun nouveau service worker. Seuls les navigateurs
// déjà inscrits reçoivent ce script à la prochaine vérification. Pas d’activation
// forcée, de suppression de données ou de réécriture du cache de l’inventaire.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(fetch(request).catch(() => new Response(
    '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>Inventaires U · Hors connexion</title><body style="font:1rem/1.5 system-ui;margin:2rem;color:#203945">'+
    '<h1>Inventaires U</h1><p>Une connexion Internet est nécessaire pour installer l’application.</p>'+
    '<a href="">Réessayer</a></body></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
});

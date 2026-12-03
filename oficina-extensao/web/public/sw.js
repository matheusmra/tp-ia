const CACHE_NAME = "oficina-ia-v2";

const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/icon.svg",
  "/catalogo_resultados.json",
  "/fonts/bricolage-grotesque-latin.woff2",
  "/fonts/bricolage-grotesque-latin-ext.woff2",
  "/fonts/public-sans-latin.woff2",
  "/fonts/public-sans-latin-ext.woff2",
  "/fonts/jetbrains-mono-latin.woff2",
  "/fonts/jetbrains-mono-latin-ext.woff2",
  "/models/normal/model.json",
  "/models/normal/group1-shard1of1.bin",
  "/models/enviesado/model.json",
  "/models/enviesado/group1-shard1of1.bin",
  "/gallery/01_treino_amostras/comparacao_treino_normal_vs_enviesado.png",
  "/gallery/01_treino_amostras/treino_normal_cao_1.jpg",
  "/gallery/01_treino_amostras/treino_normal_cao_2.jpg",
  "/gallery/01_treino_amostras/treino_normal_cao_3.jpg",
  "/gallery/01_treino_amostras/treino_normal_cao_4.jpg",
  "/gallery/01_treino_amostras/treino_normal_gato_1.jpg",
  "/gallery/01_treino_amostras/treino_normal_gato_2.jpg",
  "/gallery/01_treino_amostras/treino_normal_gato_3.jpg",
  "/gallery/01_treino_amostras/treino_normal_gato_4.jpg",
  "/gallery/01_treino_amostras/treino_vies_cao_escuro_1.jpg",
  "/gallery/01_treino_amostras/treino_vies_cao_escuro_2.jpg",
  "/gallery/01_treino_amostras/treino_vies_cao_escuro_3.jpg",
  "/gallery/01_treino_amostras/treino_vies_cao_escuro_4.jpg",
  "/gallery/01_treino_amostras/treino_vies_gato_claro_1.jpg",
  "/gallery/01_treino_amostras/treino_vies_gato_claro_2.jpg",
  "/gallery/01_treino_amostras/treino_vies_gato_claro_3.jpg",
  "/gallery/01_treino_amostras/treino_vies_gato_claro_4.jpg",
  "/gallery/02_acertos_garantidos/acerto_01_gato.jpg",
  "/gallery/02_acertos_garantidos/acerto_02_gato.jpg",
  "/gallery/02_acertos_garantidos/acerto_03_gato.jpg",
  "/gallery/02_acertos_garantidos/acerto_04_cachorro.jpg",
  "/gallery/02_acertos_garantidos/acerto_05_cachorro.jpg",
  "/gallery/02_acertos_garantidos/acerto_06_cachorro.jpg",
  "/gallery/03_limites_erros/limite_01_animais_proximos_raposa.jpg",
  "/gallery/03_limites_erros/limite_02_animais_proximos_lobo.jpg",
  "/gallery/03_limites_erros/limite_03_animais_proximos_coelho.jpg",
  "/gallery/03_limites_erros/limite_04_objetos_pessoas_pessoa.jpg",
  "/gallery/03_limites_erros/limite_05_objetos_pessoas_carro.jpg",
  "/gallery/03_limites_erros/limite_06_objetos_pessoas_prato.jpg",
  "/gallery/03_limites_erros/limite_07_desenho_pelucia_pelucia.jpg",
  "/gallery/03_limites_erros/limite_08_desenho_pelucia_desenho_cao.jpg",
  "/gallery/03_limites_erros/limite_09_desenho_pelucia_estatua_cao.jpg",
  "/gallery/03_limites_erros/limite_10_baixa_qualidade_escura.jpg",
  "/gallery/03_limites_erros/limite_11_baixa_qualidade_borrada.jpg",
  "/gallery/03_limites_erros/limite_12_baixa_qualidade_cortada.jpg",
  "/gallery/04_vies_comparacao/vies_01_vies_choque_cao.jpg",
  "/gallery/04_vies_comparacao/vies_02_vies_choque_cao.jpg",
  "/gallery/04_vies_comparacao/vies_03_vies_choque_gato.jpg",
  "/gallery/04_vies_comparacao/vies_04_vies_choque_gato.jpg",
  "/gallery/04_vies_comparacao/vies_05_vies_controle_cao.jpg",
  "/gallery/04_vies_comparacao/vies_06_vies_controle_gato.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          cache.add(new Request(url, { cache: "reload" }))
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      });
    })
  );
});

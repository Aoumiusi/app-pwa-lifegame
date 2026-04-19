const CACHE_NAME = 'life-game-v4.2';
const urlsToCache = [
  '/app/lifegame/',
  '/app/lifegame/index.html',
  '/app/lifegame/manifest.json',
  '/app/lifegame/icon-192.png',
  '/app/lifegame/icon-512.png',
  '/app/lifegame/icon-maskable-192.png',
  '/app/lifegame/icon-maskable-512.png'
];

// インストール時: 必要なリソースをキャッシュ
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Install');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[Service Worker] Caching app shell');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        // クライアントにアップデート利用可能を通知
        self.clients.matchAll().then(clients => {
          clients.forEach(client => {
            client.postMessage({
              type: 'UPDATE_AVAILABLE'
            });
          });
        });
        return self.skipWaiting();
      })
  );
});

// アクティベート時: 古いキャッシュを削除
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activate');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      // 全てのクライアントで新しいService Workerを制御開始
      return self.clients.claim();
    })
  );
});

// フェッチ時: キャッシュファーストストラテジー
self.addEventListener('fetch', (event) => {
  // GET リクエストのみ処理
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // キャッシュにある場合はそれを返す
        if (response) {
          console.log('[Service Worker] Found in cache:', event.request.url);
          return response;
        }

        // キャッシュにない場合はネットワークから取得
        console.log('[Service Worker] Fetching from network:', event.request.url);
        return fetch(event.request).then((response) => {
          // 有効なレスポンスかチェック
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // レスポンスをクローンしてキャッシュに保存
          const responseToCache = response.clone();
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
      .catch(() => {
        // ネットワークエラーの場合、HTMLリクエストならインデックスページを返す
        if (event.request.destination === 'document') {
          return caches.match('/app/lifegame/');
        }
      })
  );
});

// メッセージ処理
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});


// プッシュ通知（将来的な拡張用）
self.addEventListener('push', (event) => {
  console.log('[Service Worker] Push received');
  
  const options = {
    body: event.data ? event.data.text() : 'Life Game からの通知',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'ゲームを開く',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: '閉じる',
        icon: '/icon-192x192.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Life Game', options)
  );
});

// 通知クリック処理
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] Notification click received');

  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/app/lifegame/')
    );
  }
});

// バックグラウンド同期（オフライン時の状態保存）
self.addEventListener('sync', (event) => {
  if (event.tag === 'save-game-state') {
    console.log('[Service Worker] Background sync: save-game-state');
    // ゲーム状態の保存処理をここに実装
  }
});
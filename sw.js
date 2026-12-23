/* 摩尔缠论站点 Service Worker
   策略：
   - 静态资源（css/js/图片/字体/图标）→ 缓存优先，弱网秒开
   - 页面、JSON、图表数据 → 网络优先，失败回退缓存（断网仍可看上次的股票）
   发布新版本时只需改 CACHE_VERSION。 */
const CACHE_VERSION = 'moore-v1';
const CORE_ASSETS = [
    '/',
    '/index.html',
    '/TDXDLL.html',
    '/TDXDLLFull.html',
    '/TDXExtraLink.html',
    '/meclyksp.html',
    '/goodsites.html',
    '/whattodo.html',
    '/404.html',
    '/assets/site.css',
    '/assets/site-nav.js',
    '/manifest.json',
    '/favicon.ico',
    '/public/webhqchart.demo/demo/RXZT.html'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then((cache) => cache.addAll(CORE_ASSETS))
            .catch(() => {})
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

function isStatic(url) {
    return /\.(css|js|mjs|webp|avif|jpe?g|png|svg|ico|woff2?)$/i.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    let url;
    try {
        url = new URL(req.url);
    } catch (e) {
        return;
    }
    if (url.origin !== self.location.origin) return;

    if (isStatic(url)) {
        // 静态资源：先返回缓存，同时后台更新（下次访问即最新，无需手动升版本）
        event.respondWith(
            caches.match(req).then((hit) => {
                const network = fetch(req).then((res) => {
                    if (res && res.ok) {
                        const copy = res.clone();
                        caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
                    }
                    return res;
                }).catch(() => hit);
                return hit || network;
            })
        );
        return;
    }

    event.respondWith(
        fetch(req)
            .then((res) => {
                const copy = res.clone();
                caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
                return res;
            })
            .catch(() => caches.match(req).then((hit) => hit || caches.match('/index.html')))
    );
});

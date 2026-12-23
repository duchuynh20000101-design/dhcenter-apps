/* DH CENTER CORE – service worker dùng chung. Mỗi app gọi DHC_SW({ ver, shell }) trong sw.js của mình.
   Phạm vi = thư mục của app → mỗi app một service worker, một bộ đệm, một đăng ký đẩy riêng.
   KHÔNG lưu đệm dữ liệu API. Thông báo đẩy không kèm nội dung → chỉ hiện câu chung chung (không lộ thông tin cá nhân trên màn hình khoá). */
function DHC_SW(o) {
  var VER = o.ver, SHELL = o.shell;
  self.addEventListener('install', function (e) { e.waitUntil(caches.open(VER).then(function (c) { return c.addAll(SHELL); })); });
  self.addEventListener('activate', function (e) {
    e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf(o.app + '-') === 0 && k !== VER; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
  });
  self.addEventListener('message', function (e) { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
  self.addEventListener('fetch', function (e) {
    var u = new URL(e.request.url);
    if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
    e.respondWith(fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(VER).then(function (ca) { ca.put(e.request, c); }); } return r; })
      .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('./index.html'); }); }));
  });
  self.addEventListener('push', function (e) {
    e.waitUntil(self.registration.showNotification(o.ten, { body: o.tbMacDinh, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: o.app, data: { url: './' } }));
  });
  self.addEventListener('notificationclick', function (e) {
    e.notification.close();
    e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
      for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(self.registration.scope) === 0 && 'focus' in cs[i]) return cs[i].focus();
      return self.clients.openWindow('./');
    }));
  });
}

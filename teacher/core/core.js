/* DH CENTER CORE – thư viện dùng chung cho 5 ứng dụng (DH STUDENT · DH PARENT · DH TEACHER · DH DIRECTOR · DH ADMIN).
   Không chứa nghiệp vụ và không chứa phân quyền: máy chủ GAS (doPost → hàm web có kiểm quyền + kiểm "app") quyết định.
   Mỗi ứng dụng có phiên riêng (sessionStorage khoá theo tên app), service worker riêng (phạm vi thư mục app), đăng ký đẩy riêng. */
(function () {
  'use strict';
  var CFG = window.DHC_CFG, A = null, S = {}, timer = null, inflight = {}, $app, K_S;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { var t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.getElementById('toasts').appendChild(t); setTimeout(function () { t.remove(); }, 3200); }
  function save() { sessionStorage.setItem(K_S, JSON.stringify(S)); }
  function setOff(v) { var b = document.getElementById('offBar'); if (b) b.hidden = !v; }

  /* API: mọi yêu cầu mang tên ứng dụng (app) – máy chủ chỉ cho mỗi app gọi đúng nhóm hàm và đúng vai trò của app đó */
  function api(fn) {
    var args = [].slice.call(arguments, 1), key = fn + JSON.stringify(args);
    if (inflight[key]) return inflight[key];
    var p = fetch(CFG.api, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: A.app, fn: fn, tok: S.tok || S.t || '', args: args }) })
      .then(function (r) { if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status); return r.json(); })
      .then(function (j) { setOff(false); if (!j.ok) { var e = new Error(j.loi || 'Lỗi không rõ'); e.srv = 1; throw e; } return j.data; },
        function (e) { if (e.srv) throw e; setOff(true); var x = new Error('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.'); x.net = 1; throw x; });
    inflight[key] = p; p.then(done, done); function done() { delete inflight[key]; }
    return p;
  }

  /* Khung giao diện riêng của từng app (tên, biểu tượng, màu, menu do app khai báo) */
  function shell(title, body) {
    var h = location.hash || '#/';
    var items = A.nav.map(function (n) { return '<a href="' + n[0] + '" class="' + (h === n[0] ? 'on' : '') + '"><span class="ic">' + n[1] + '</span><span>' + n[2] + '</span></a>'; }).join('');
    $app.innerHTML = '<div class="shell"><aside class="side"><div class="brand"><img src="core/logo-dh.svg" alt="DH CENTER"><div><b>' + esc(A.ten) + '</b><small>DH CENTER · ANH GIÁO ĐỨC</small></div></div>' +
      '<nav class="nav">' + items + '</nav><div class="who">' + esc(A.vaiTen) + '<br><b>' + esc(S.ten || '') + '</b><br><a href="#/thoat">Thoát</a></div></aside>' +
      '<main class="main"><div class="top"><h1><img class="tlogo" src="core/logo-dh.svg" alt="">' + esc(title) + '</h1><span class="sync" id="sync"></span></div>' + body + '</main>' +
      '<nav class="bnav">' + items + '<a href="#/thoat"><span class="ic">🚪</span><span>Thoát</span></a></nav></div>';
  }
  function loginPage(formHtml) {
    clearInterval(timer);
    $app.innerHTML = '<div class="login"><div class="logo"><img src="core/logo-dh.svg" alt="DH CENTER"><h1>' + esc(A.ten) + '</h1><p>' + esc(A.moTa) + '</p></div><div class="card" id="frm">' + formHtml + '</div>' +
      '<p class="small mut" style="text-align:center"><a href="#/huong-dan-cai">Cài ' + esc(A.ten) + ' lên điện thoại</a></p><p class="eco">Thuộc hệ sinh thái DH CENTER · ' + esc(A.ver) + '</p></div>';
  }
  function synced() { var e = document.getElementById('sync'); if (e) e.textContent = 'Cập nhật lúc ' + new Date().toLocaleTimeString('vi-VN', { hour12: false }); }
  function errBox(e) { return '<div class="card"><div class="err">' + esc(e.message) + '</div><button class="btn sec" onclick="location.reload()">Tải lại</button></div>'; }
  function autoSync(fn) { clearInterval(timer); timer = setInterval(function () { if (document.visibilityState === 'visible' && navigator.onLine) fn(true); }, 30000); }
  function val(id) { return (document.getElementById(id).value || '').trim(); }
  /* Gắn nút đăng nhập: fn trả Promise<phiên>; app tự kiểm đúng vai trò của mình (máy chủ kiểm lại ở mọi lệnh sau) */
  function onLogin(fn) {
    var b = document.getElementById('go'), err = document.getElementById('err');
    function run() { b.disabled = true; err.textContent = ''; fn().then(function (s) { S = s; save(); location.hash = '#/'; route(); },
      function (e) { err.textContent = e.message; b.disabled = false; }); }
    b.onclick = run; [].forEach.call(document.querySelectorAll('#frm input'), function (i) { i.onkeydown = function (ev) { if (ev.key === 'Enter') run(); }; });
  }
  function hetPhien(e) { if (/Phiên đăng nhập đã hết hạn|chưa đăng nhập|không dùng được trong ứng dụng/.test(e.message)) { toast(e.message); S = {}; save(); location.hash = '#/'; route(); return true; } return false; }

  /* Hiển thị dùng chung cho dữ liệu tiến độ (học sinh, phụ huynh) */
  function txt(x) { if (x == null) return ''; if (typeof x !== 'object') return String(x); return [x.mon, x.noiDung || x.nd || x.bai || x.text || x.v].filter(Boolean).join(': ') || JSON.stringify(x); }
  function ttBadge(s) {
    if (s.choXN) return '<span class="badge warn">Chờ thầy xác nhận vào lớp</span>';
    if (s.trangThai === 'Đã về') return '<span class="badge info">Đã về</span>';
    if (s.coMat) return '<span class="badge ok">Có mặt' + (s.gioVao ? ' · ' + esc(s.gioVao) : '') + '</span>';
    return '<span class="badge">Chưa vào lớp</span>';
  }
  function tienDoView(d, ai) {
    var bb = (d.baoBai || []).map(txt), ld = (d.loiDan || []).map(txt);
    return '<div class="kpis"><div class="kpi ' + (d.coMat ? 'ok' : '') + '"><span>Hôm nay</span><b style="font-size:16px">' + ttBadge(d) + '</b></div>' +
      '<div class="kpi"><span>Tiến độ bài tối nay</span><b>' + (d.pct || 0) + '%</b><div class="bar"><i style="width:' + Math.min(100, d.pct || 0) + '%"></i></div></div>' +
      '<div class="kpi"><span>Báo bài</span><b>' + (d.daNhap ? 'Đã báo' : 'Chưa') + '</b><span>' + esc(d.gioNhap || '') + '</span></div>' +
      '<div class="kpi"><span>Ngày</span><b style="font-size:16px">' + esc(d.xemNgay || d.homNay || '') + '</b><span>giờ máy chủ ' + esc(d.gio || '') + '</span></div></div>' +
      (d.choXN ? '<div class="card note">Trợ giảng đã ghi nhận ' + ai + ' vào lớp, đang chờ thầy xác nhận. Thông tin buổi học hiện sau khi thầy xác nhận.</div>' : '') +
      '<div class="card"><h2>Báo bài hôm nay</h2>' + (bb.length ? '<ul class="list">' + bb.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<p class="mut">Chưa có nội dung báo bài.</p>') + '</div>' +
      (ld.length ? '<div class="card"><h2>Lời dặn</h2><ul class="list">' + ld.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="card"><h2>Môn ngày mai' + (d.ngayMai ? ' (' + esc(d.ngayMai) + ')' : '') + '</h2><div class="row">' + ((d.monMai || []).map(function (m) { return '<span class="badge info">' + esc(m) + '</span>'; }).join(' ') || '<span class="mut">–</span>') + '</div></div>';
  }
  function lichSuView(ls) {
    ls = ls || []; if (!ls.length) return '<div class="card"><p class="mut">Chưa có lịch sử báo bài trong 30 ngày.</p></div>';
    return '<div class="card"><ul class="list">' + ls.map(function (x) { return '<li><span>' + esc(x.ngay || x.d || '') + '</span><span class="grow small">' + esc(txt(x.noiDung || x.bb || x)) + '</span></li>'; }).join('') + '</ul></div>';
  }

  /* Thông báo đẩy – riêng từng app (đăng ký gắn với service worker của app). Gửi từ máy chủ: W-01 CHƯA KÍCH HOẠT */
  function daCai() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function pushInfo() {
    if (!('PushManager' in window) || !('serviceWorker' in navigator)) return Promise.resolve(/iPhone|iPad/.test(navigator.userAgent) && !daCai() ? 'iPhone: cần "Thêm vào MH chính" trước' : 'Trình duyệt không hỗ trợ');
    return navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.pushManager.getSubscription() : null; }).then(function (s) { return s ? 'Đã đăng ký trên máy này' : 'Chưa đăng ký'; }).catch(function (e) { return 'Lỗi: ' + e.message; });
  }
  function viewTB() {
    pushInfo().then(function (st) {
      shell('Thông báo', '<div class="card"><h2>Thông báo đẩy của ' + esc(A.ten) + '</h2><p>Trạng thái trên máy này: <b>' + esc(st) + '</b></p>' +
        '<p class="small">' + esc(A.ten) + ' chỉ nhận các loại thông báo sau:</p><ul class="steps small">' + A.loaiTB.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="row" style="margin-top:10px"><button class="btn" disabled title="Chờ phê duyệt W-01">Bật thông báo (chờ phê duyệt)</button><button class="btn sec" id="thu">Thử hiện thông báo trên máy</button></div>' +
        '<p class="small mut" style="margin-top:10px">Gửi thông báo từ máy chủ (W-01) <b>chưa kích hoạt</b>. Nội dung trên màn hình khoá luôn chung chung, không có tên, điểm hay học phí.</p></div>');
      document.getElementById('thu').onclick = function () {
        if (!('Notification' in window)) { toast('Trình duyệt không hỗ trợ thông báo'); return; }
        Notification.requestPermission().then(function (p) { if (p !== 'granted') { toast('Chưa cho phép thông báo'); return; }
          navigator.serviceWorker.ready.then(function (r) { r.showNotification(A.ten, { body: 'Máy này hiện được thông báo (thử trên máy).', icon: 'icons/icon-192.png', tag: 'thu-may' }); }); });
      };
    });
  }
  var promptCai = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); promptCai = e; });
  function viewCai(trongApp) {
    var body = '<div class="card"><h2>' + (daCai() ? '✅ ' + esc(A.ten) + ' đang chạy dạng ứng dụng đã cài' : 'Cài ' + esc(A.ten) + ' lên thiết bị') + '</h2>' +
      (promptCai ? '<button class="btn" id="cai">Cài ' + esc(A.ten) + ' ngay</button>' : '') +
      '<h3 style="font-size:15px">Android (Chrome)</h3><ol class="steps"><li>Mở link ' + esc(A.ten) + ' bằng <b>Chrome</b>.</li><li>Bấm <b>⋮</b> → <b>Cài đặt ứng dụng</b>.</li><li>Biểu tượng <b>' + esc(A.ten) + '</b> xuất hiện trên màn hình chính.</li></ol>' +
      '<h3 style="font-size:15px">iPhone / iPad (Safari)</h3><ol class="steps"><li>Mở link bằng <b>Safari</b> (không mở trong Zalo/Facebook).</li><li>Bấm <b>Chia sẻ</b> → <b>Thêm vào MH chính</b> → <b>Thêm</b>.</li></ol>' +
      '<h3 style="font-size:15px">Máy tính (Chrome / Edge)</h3><ol class="steps"><li>Bấm biểu tượng <b>Cài đặt</b> ở cuối thanh địa chỉ.</li></ol></div>';
    if (trongApp) shell('Cài đặt', body + '<div class="card"><h2>Phiên làm việc</h2><p class="small">Đăng nhập của ' + esc(A.ten) + ' riêng với các ứng dụng DH CENTER khác. Đóng ứng dụng sẽ phải đăng nhập lại' + (A.giuLink ? '; link phụ huynh được nhớ trên máy này' : '') + '.</p><a class="btn sec" href="#/thoat">Thoát</a>' + (A.giuLink ? ' <button class="btn ghost" id="quen">Quên link trên máy này</button>' : '') + '</div>');
    else $app.innerHTML = '<div class="login"><div class="logo"><img src="core/logo-dh.svg" alt="DH CENTER"><h1>' + esc(A.ten) + '</h1></div>' + body + '<a class="btn sec" href="#/">← Về đăng nhập</a></div>';
    var c = document.getElementById('cai'); if (c) c.onclick = function () { promptCai.prompt(); promptCai.userChoice.then(function () { promptCai = null; viewCai(trongApp); }); };
    var q = document.getElementById('quen'); if (q) q.onclick = function () { localStorage.removeItem(A.giuLink); toast('Đã quên link trên máy này'); location.hash = '#/thoat'; };
  }

  /* Định tuyến */
  function route(im) {
    var h = location.hash || '#/';
    if (h === '#/thoat') { clearInterval(timer); S = {}; save(); location.replace('#/'); return; }
    if (h === '#/huong-dan-cai') { viewCai(false); return; }
    if (!S.vai) { if (A.boot && A.boot()) return; A.login(); return; }
    if (A.vai.indexOf(S.vai) < 0) { S = {}; save(); A.login(); return; }   // phiên không thuộc app này → bỏ
    var r = A.routes[h] || (h === '#/thong-bao' ? viewTB : h === '#/cai-dat' ? function () { viewCai(true); } : null);
    if (!r) { location.replace(A.nav[0][0]); return; }
    clearInterval(timer); r(im === true);
  }

  window.DHC = {
    start: function (app) {
      A = app; K_S = 'dhc_' + A.app + '_phien'; $app = document.getElementById('app');
      try { S = JSON.parse(sessionStorage.getItem(K_S)) || {}; } catch (e) { S = {}; }
      document.getElementById('envName').textContent = CFG.moiTruong;
      window.addEventListener('hashchange', function () { route(); });
      window.addEventListener('online', function () { setOff(false); route(); }); window.addEventListener('offline', function () { setOff(true); });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && S.vai) route(true); });
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').then(function (reg) {
          function moi(w) { document.getElementById('updBar').hidden = false; document.getElementById('updBtn').onclick = function () { w.postMessage('SKIP_WAITING'); }; }
          if (reg.waiting && navigator.serviceWorker.controller) moi(reg.waiting);
          reg.addEventListener('updatefound', function () { var w = reg.installing; w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) moi(w); }); });
        }).catch(function () {});
        var rl = false; navigator.serviceWorker.addEventListener('controllerchange', function () { if (!rl) { rl = true; location.reload(); } });
      }
      route();
    },
    api: api, shell: shell, loginPage: loginPage, onLogin: onLogin, val: val, esc: esc, toast: toast, synced: synced, errBox: errBox, autoSync: autoSync, hetPhien: hetPhien,
    tienDoView: tienDoView, lichSuView: lichSuView, route: route, daCai: daCai, pushInfo: pushInfo,
    phien: function () { return S; }, datPhien: function (s) { S = s; save(); },
    state: function () { return { app: A && A.app, vai: S.vai, coTok: !!S.tok, coT: !!S.t }; }   // cho kiểm thử tự động (không lộ tok)
  };
})();

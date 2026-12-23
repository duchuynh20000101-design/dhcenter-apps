/* DH ADMIN – ứng dụng quản trị hệ thống. Hệ thống CHƯA có vai "quản trị" riêng: giữ cơ chế đang có (PIN thầy) cho đến khi được duyệt thiết kế riêng.
   Máy chủ chỉ cho DH ADMIN gọi pwaTinhTrang (tình trạng kỹ thuật) – không xem dữ liệu học sinh, không đổi cấu hình / tài khoản. */
(function () {
  var D = window.DHC, CFG = window.DHC_CFG;
  function swInfo() { if (!('serviceWorker' in navigator)) return Promise.resolve('Trình duyệt không hỗ trợ'); return navigator.serviceWorker.getRegistration().then(function (r) { return r && r.active ? 'Đang hoạt động (phạm vi ' + new URL(r.scope).pathname + ')' : 'Chưa đăng ký'; }); }
  function tinhTrang() {
    D.shell('Tình trạng hệ thống', '<div class="card mut">Đang kiểm tra…</div>');
    Promise.all([D.api('pwaTinhTrang').catch(function (e) { if (D.hetPhien(e)) throw e; return { loi: e.message }; }), swInfo(), D.pushInfo()]).then(function (r) {
      var v = r[0];
      D.shell('Tình trạng hệ thống', '<div class="kpis"><div class="kpi ' + (v.loi ? 'bad' : 'ok') + '"><span>API máy chủ</span><b style="font-size:16px">' + D.esc(v.api || 'Lỗi') + '</b></div><div class="kpi"><span>Môi trường</span><b style="font-size:16px">' + D.esc(v.build || '–') + '</b></div>' +
        '<div class="kpi"><span>Khu học tập</span><b style="font-size:16px">' + D.esc(v.th || '–') + '</b></div><div class="kpi warn"><span>Thông báo đẩy</span><b style="font-size:14px">' + D.esc(v.push || '–') + '</b></div></div>' +
        '<div class="card"><h2>Chi tiết</h2><ul class="list"><li><span>Giờ máy chủ</span><b>' + D.esc(v.gioMayChu || v.loi || '') + '</b></li><li><span>Ứng dụng máy chủ nhận</span><b>' + D.esc((v.apps || []).join(', ')) + '</b></li>' +
        '<li><span>Service worker DH ADMIN</span><b>' + D.esc(r[1]) + '</b></li><li><span>Đăng ký đẩy trên máy này</span><b>' + D.esc(r[2]) + '</b></li><li><span>Chạy dạng ứng dụng đã cài</span><b>' + (D.daCai() ? 'Có' : 'Không') + '</b></li>' +
        '<li><span>Máy chủ API</span><code>' + D.esc(CFG.api.replace(/(macros\/s\/.{10}).*(\/exec)/, '$1…$2')) + '</code></li></ul></div>' +
        '<div class="card note">DH ADMIN hiện <b>chỉ xem</b> tình trạng kỹ thuật. Vai "quản trị" riêng (tài khoản, nhật ký bảo mật, sao lưu) chờ chủ dự án duyệt thiết kế (W-03).</div>' +
        '<button class="btn sec" id="xoaDem">Xoá bộ nhớ đệm DH ADMIN trên máy này</button>');
      document.getElementById('xoaDem').onclick = function () { caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('admin-') === 0; }).map(function (k) { return caches.delete(k); })); }).then(function () { D.toast('Đã xoá bộ nhớ đệm DH ADMIN.'); }); };
      D.synced();
    }, function () {});
  }
  function baoMat() { D.shell('Bảo mật', '<div class="card"><h2>Cảnh báo kỹ thuật & bảo mật</h2><ul class="list"><li><span>Đăng nhập sai nhiều lần (TEST)</span><span class="badge">Khoá 15 phút sau 5 lần – chỉ bản TEST</span></li><li><span>Kiểm quyền theo ứng dụng</span><span class="badge ok">Bật ở máy chủ</span></li><li><span>Gửi thông báo từ máy chủ</span><span class="badge warn">Chưa kích hoạt (W-01)</span></li></ul><p class="small mut">Nhật ký bảo mật chi tiết sẽ có khi vai quản trị riêng được duyệt.</p></div>'); }
  D.start({
    app: 'admin', ten: 'DH ADMIN', vaiTen: 'Quản trị hệ thống', moTa: 'Giám sát kỹ thuật và an toàn hệ thống', ver: 'admin-0.2.1', vai: ['thay'],
    nav: [['#/', '🖥️', 'Hệ thống'], ['#/bao-mat', '🛡️', 'Bảo mật'], ['#/thong-bao', '🔔', 'Thông báo'], ['#/cai-dat', '⚙️', 'Cài đặt']],
    loaiTB: ['Cảnh báo kỹ thuật (máy chủ lỗi, hết hạn mức)', 'Cảnh báo bảo mật (đăng nhập bất thường)'],
    routes: { '#/': tinhTrang, '#/bao-mat': baoMat },
    login: function () {
      D.loginPage('<h2 style="margin-top:0">Quản trị hệ thống</h2><p class="note" style="margin-top:0">Chưa có tài khoản quản trị riêng – tạm dùng <b>PIN của thầy</b> (giữ cơ chế hiện tại, chờ duyệt thiết kế riêng). DH ADMIN chỉ xem tình trạng kỹ thuật.</p>' +
        '<label for="pin">PIN của thầy</label><input id="pin" type="password" inputmode="numeric" autocomplete="current-password"><div class="err" id="err"></div><button class="btn block" id="go">Đăng nhập</button>');
      D.onLogin(function () { return D.api('kiemPin', 'Thầy', D.val('pin')).then(function (r) { return { vai: r.vai, tok: r.tok, ten: 'Quản trị (PIN thầy)' }; }); });
    }
  });
})();

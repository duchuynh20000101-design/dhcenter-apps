/* DH DIRECTOR – ứng dụng của chủ trung tâm. Đăng nhập: PIN của thầy hiện tại (không đổi cơ chế). */
(function () {
  var D = window.DHC;
  function tongQuan(im, chiXN) {
    var tt = chiXN ? 'Xác nhận vào lớp' : 'Tổng quan trung tâm';
    if (!im) D.shell(tt, '<div class="card mut">Đang tải…</div>');
    D.api('thayDuLieu', '').then(function (d) {
      var ds = d.ds || [], co = ds.filter(function (s) { return s.coMat; }).length, cho = ds.filter(function (s) { return s.tgXN && !s.thayXN; }), bb = ds.filter(function (s) { return s.daNhap; }).length;
      var kp = '<div class="kpis"><div class="kpi"><span>Học sinh</span><b>' + ds.length + '</b></div><div class="kpi ok"><span>Có mặt</span><b>' + co + '</b></div><div class="kpi warn"><span>Chờ thầy xác nhận</span><b>' + cho.length + '</b></div><div class="kpi"><span>Đã báo bài</span><b>' + bb + '</b></div></div>';
      var list = (chiXN ? cho : ds).map(function (s) {
        return '<li><span class="grow"><b>' + D.esc(s.ma) + '</b> <span class="mut small">lớp ' + D.esc(s.lop) + ' · ' + D.esc(s.trangThai || 'chưa có trạng thái') + ' · ' + (s.pct || 0) + '%</span><br>' + (s.thayXN ? '<span class="badge ok">Đã xác nhận</span>' : s.tgXN ? '<span class="badge warn">' + D.esc(s.tgXN.nguoi) + ' đã ghi</span>' : '<span class="badge">Chưa vào lớp</span>') + '</span>' +
          (s.tgXN && !s.thayXN ? '<button class="btn sm" data-xn="' + D.esc(s.ma) + '">Xác nhận có mặt</button>' : '') + '</li>';
      }).join('');
      D.shell(tt, (chiXN ? '' : '<div class="hero"><h2>Chào thầy</h2><p>' + co + '/' + ds.length + ' học sinh có mặt · ' + cho.length + ' chờ thầy xác nhận</p></div>') + kp +
        '<div class="card"><h2>' + (chiXN ? 'Chờ thầy xác nhận' : 'Học sinh hôm nay') + '</h2>' + (list ? '<ul class="list">' + list + '</ul>' : '<p class="mut">Không có mục nào.</p>') + '</div>' +
        ((d.khan || []).length ? '<div class="card"><h2>Việc khẩn</h2><p>' + d.khan.length + ' mục – xem ở cổng thầy.</p></div>' : ''));
      [].forEach.call(document.querySelectorAll('[data-xn]'), function (b) { b.onclick = function () { b.disabled = true; D.api('thayGhi', '', b.getAttribute('data-xn'), 'Thầy xác nhận có mặt').then(function () { D.toast('Đã xác nhận: ' + b.getAttribute('data-xn')); tongQuan(true, chiXN); }, function (e) { b.disabled = false; D.toast(e.message); }); }; });
      D.synced();
    }, function (e) { D.hetPhien(e) || D.shell(tt, D.errBox(e)); });
    D.autoSync(function (x) { tongQuan(x, chiXN); });
  }
  function baoCao() { D.shell('Báo cáo', '<div class="card"><h2>Báo cáo trung tâm</h2><p class="mut">Học phí, doanh thu, báo cáo tuần/tháng sẽ đưa vào DH DIRECTOR ở giai đoạn sau (không đổi nghiệp vụ học phí hiện tại). Hiện xem ở cổng thầy trên web.</p></div>'); }
  D.start({
    app: 'director', ten: 'DH DIRECTOR', vaiTen: 'Chủ trung tâm', moTa: 'Điều hành trung tâm DH CENTER', ver: 'director-0.2.0', vai: ['thay'],
    nav: [['#/', '📊', 'Tổng quan'], ['#/xac-nhan', '✔️', 'Xác nhận'], ['#/bao-cao', '📈', 'Báo cáo'], ['#/thong-bao', '🔔', 'Thông báo'], ['#/cai-dat', '⚙️', 'Cài đặt']],
    loaiTB: ['Học sinh chờ thầy xác nhận vào lớp', 'Báo cáo cuối ngày', 'Cảnh báo vận hành trung tâm'],
    routes: { '#/': function (im) { tongQuan(im, false); }, '#/xac-nhan': function (im) { tongQuan(im, true); }, '#/bao-cao': baoCao },
    login: function () {
      D.loginPage('<h2 style="margin-top:0">Chủ trung tâm</h2><label for="pin">PIN của thầy</label><input id="pin" type="password" inputmode="numeric" autocomplete="current-password"><div class="err" id="err"></div><button class="btn block" id="go">Đăng nhập</button>');
      D.onLogin(function () { return D.api('kiemPin', 'Thầy', D.val('pin')).then(function (r) { return { vai: r.vai, tok: r.tok, ten: 'Thầy' }; }); });
    }
  });
})();

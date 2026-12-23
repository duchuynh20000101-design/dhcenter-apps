/* DH TEACHER – ứng dụng của giáo viên / trợ giảng. Đăng nhập: tên + PIN hiện tại (không đổi cơ chế). Thầy chủ trung tâm dùng DH DIRECTOR. */
(function () {
  var D = window.DHC;
  function diemDanh(im) {
    if (!im) D.shell('Điểm danh hôm nay', '<div class="card mut">Đang tải…</div>');
    D.api('tgDuLieu', '').then(function (d) {
      var ds = d.ds || [], co = ds.filter(function (s) { return s.coMat || s.tgXN; }).length;
      D.shell('Điểm danh hôm nay', '<div class="kpis"><div class="kpi"><span>Học sinh</span><b>' + ds.length + '</b></div><div class="kpi ok"><span>Đã ghi có mặt</span><b>' + co + '</b></div><div class="kpi warn"><span>Chưa vào lớp</span><b>' + (ds.length - co) + '</b></div><div class="kpi"><span>Ngày</span><b style="font-size:16px">' + D.esc(d.xemNgay || d.homNay || '') + '</b></div></div>' +
        '<div class="card"><h2>Danh sách lớp</h2><ul class="list">' + ds.map(function (s) {
          var da = s.coMat || s.tgXN;
          return '<li><span class="grow"><b>' + D.esc(s.ma) + '</b> <span class="mut small">lớp ' + D.esc(s.lop) + '</span><br>' + (s.thayXN ? '<span class="badge ok">Thầy đã xác nhận</span>' : s.tgXN ? '<span class="badge warn">' + D.esc(s.tgXN.nguoi) + ' ghi lúc ' + D.esc(String(s.tgXN.gio || '').slice(-5)) + ' · chờ thầy</span>' : '<span class="badge">Chưa vào lớp</span>') + '</span>' +
            (da ? '' : '<button class="btn ok sm" data-cm="' + D.esc(s.ma) + '">Có mặt</button>') + '</li>';
        }).join('') + '</ul></div><p class="small mut">"Có mặt" là bước 1. Thầy xác nhận ở bước 2 (DH DIRECTOR). Người ghi lấy từ phiên đăng nhập của bạn.</p>');
      [].forEach.call(document.querySelectorAll('[data-cm]'), function (b) { b.onclick = function () { b.disabled = true; D.api('tgGhi', '', '', b.getAttribute('data-cm'), 'Có mặt').then(function () { D.toast('Đã ghi có mặt: ' + b.getAttribute('data-cm')); diemDanh(true); }, function (e) { b.disabled = false; D.toast(e.message); }); }; });
      D.synced();
    }, function (e) { D.hetPhien(e) || D.shell('Điểm danh hôm nay', D.errBox(e)); });
    D.autoSync(diemDanh);
  }
  function lich() { D.shell('Lịch dạy', '<div class="card"><h2>Lịch dạy & công việc</h2><p class="mut">Lịch dạy, bài cần chấm và việc được giao sẽ đưa vào DH TEACHER ở giai đoạn sau. Hiện xem ở cổng trợ giảng trên web.</p></div>'); }
  D.start({
    app: 'teacher', ten: 'DH TEACHER', vaiTen: 'Giáo viên / Trợ giảng', moTa: 'Điểm danh và theo dõi lớp', ver: 'teacher-0.2.1', vai: ['tg'],
    nav: [['#/', '✅', 'Điểm danh'], ['#/lich', '🗓️', 'Lịch dạy'], ['#/thong-bao', '🔔', 'Thông báo'], ['#/cai-dat', '⚙️', 'Cài đặt']],
    loaiTB: ['Lịch dạy thay đổi', 'Bài cần chấm', 'Công việc được giao'],
    routes: { '#/': diemDanh, '#/lich': lich },
    login: function () {
      D.loginPage('<h2 style="margin-top:0">Giáo viên / Trợ giảng</h2><label for="ng">Tên (như trong hệ thống)</label><input id="ng" autocomplete="username">' +
        '<label for="pin">PIN</label><input id="pin" type="password" inputmode="numeric" autocomplete="current-password"><div class="err" id="err"></div><button class="btn block" id="go">Đăng nhập</button>' +
        '<p class="small mut" style="margin:12px 0 0">Thầy chủ trung tâm dùng ứng dụng <b>DH DIRECTOR</b>.</p>');
      D.onLogin(function () { var ng = D.val('ng'); return D.api('kiemPin', ng, D.val('pin')).then(function (r) { return { vai: r.vai, tok: r.tok, ten: ng }; }); });
    }
  });
})();

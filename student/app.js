/* DH STUDENT – ứng dụng của học sinh. Đăng nhập: mã học sinh + mật khẩu hiện tại (không đổi cơ chế). */
(function () {
  var D = window.DHC, last = null;
  function home(im) {
    var S = D.phien();
    if (!im) D.shell('Hôm nay của em', '<div class="card mut">Đang tải…</div>');
    D.api('hsTienDo', S.ma, '').then(function (d) {
      last = d;
      D.shell('Hôm nay của em', '<div class="hero"><h2>Chào ' + D.esc(S.ma) + ' 👋</h2><p>Bài tối nay đã làm ' + (d.pct || 0) + '%. Cố lên nhé!</p></div>' +
        (S.macDinh ? '<div class="card note">Em đang dùng mật khẩu mặc định. Đổi mật khẩu ở trang web báo bài của trung tâm.</div>' : '') + D.tienDoView(d, 'em'));
      D.synced();
    }, function (e) { if (last && e.net) { D.shell('Hôm nay của em', D.tienDoView(last, 'em')); return; } D.hetPhien(e) || D.shell('Hôm nay của em', D.errBox(e)); });
    D.autoSync(home);
  }
  function lichSu() {
    D.shell('Lịch sử báo bài', '<div class="card mut">Đang tải…</div>');
    D.api('lichSuBB', D.phien().ma).then(function (d) { D.shell('Lịch sử báo bài', D.lichSuView(d)); D.synced(); }, function (e) { D.hetPhien(e) || D.shell('Lịch sử báo bài', D.errBox(e)); });
  }
  function ketQua() {
    D.shell('Kết quả học tập', '<div class="card"><h2>Bài luyện tập & kết quả</h2><p class="mut">Khu luyện đề (Toán 10, 11, 12, KHTN 7, 9) đang dùng trên trang học tập của trung tâm. Sẽ đưa vào DH STUDENT ở giai đoạn sau, cùng tài khoản này.</p></div>');
  }
  D.start({
    app: 'student', ten: 'DH STUDENT', vaiTen: 'Học sinh', moTa: 'Ứng dụng học tập dành cho học sinh', ver: 'student-0.2.0', vai: ['hs'],
    nav: [['#/', '🏠', 'Hôm nay'], ['#/lich-su', '📚', 'Báo bài'], ['#/ket-qua', '🏆', 'Kết quả'], ['#/thong-bao', '🔔', 'Thông báo'], ['#/cai-dat', '⚙️', 'Cài đặt']],
    loaiTB: ['Bài tập / báo bài mới', 'Lịch học thay đổi', 'Kết quả bài luyện tập'],
    routes: { '#/': home, '#/lich-su': lichSu, '#/ket-qua': ketQua },
    login: function () {
      D.loginPage('<h2 style="margin-top:0">Học sinh đăng nhập</h2><label for="ma">Mã học sinh</label><input id="ma" list="dsHS" autocomplete="username" placeholder="Gõ để tìm mã của em"><datalist id="dsHS"></datalist>' +
        '<label for="mk">Mật khẩu</label><input id="mk" type="password" autocomplete="current-password"><div class="err" id="err"></div><button class="btn block" id="go">Đăng nhập</button>' +
        '<p class="small mut" style="margin:12px 0 0">Quên mật khẩu? Báo thầy hoặc trợ giảng để được cấp lại.</p>');
      D.api('getData').then(function (d) { document.getElementById('dsHS').innerHTML = (d.students || []).map(function (s) { return '<option value="' + D.esc(s.ma) + '">'; }).join(''); }).catch(function () {});
      D.onLogin(function () { var ma = D.val('ma'); return D.api('hsDangNhap', ma, D.val('mk')).then(function (r) { return { vai: r.vai, tok: r.tok, ma: ma, ten: ma, macDinh: r.macDinh }; }); });
    }
  });
})();

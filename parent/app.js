/* DH PARENT – ứng dụng của phụ huynh. Đăng nhập: LINK PHỤ HUYNH RIÊNG của học sinh (địa chỉ link giữ nguyên, không cần tài khoản).
   Mở thẳng bằng ?t=… (từ link cũ) hoặc dán link. Link được nhớ trên máy này để không phải dán lại. */
(function () {
  var D = window.DHC, K = 'dhc_parent_link', last = null;
  function maTuLink(s) { s = String(s || '').trim(); var m = s.match(/[?&]t=([A-Za-z0-9_-]{6,20})/); if (m) return m[1]; return /^[A-Za-z0-9_-]{6,20}$/.test(s) ? s : ''; }
  // Mọi trường hợp link không mở được (sai, hết hiệu lực…) hiện CÙNG MỘT câu – không tiết lộ lý do (REBUILD_PLAN §3b.3). Lỗi mạng giữ nguyên để phụ huynh biết thử lại.
  var LINK_SAI = 'Link không hợp lệ hoặc đã hết hiệu lực. Vui lòng liên hệ trung tâm.';
  function moLink(t) { D.datPhien({ t: t }); return D.api('phTienDo', t, '').then(function (d) { localStorage.setItem(K, t); return { vai: 'ph', t: t, ma: d.ma, ten: 'Phụ huynh em ' + d.ma }; }, function (e) { D.datPhien({}); throw e && e.net ? e : new Error(LINK_SAI); }); }
  function home(im) {
    var S = D.phien();
    if (!im) D.shell('Con hôm nay', '<div class="card mut">Đang tải…</div>');
    D.api('phTienDo', S.t, '').then(function (d) {
      last = d;
      D.shell('Con hôm nay', '<div class="hero"><h2>Em ' + D.esc(d.ma) + '</h2><p>' + (d.choXN ? 'Đang chờ thầy xác nhận vào lớp' : d.coMat ? 'Đã có mặt tại trung tâm' : 'Chưa vào lớp hôm nay') + '</p></div>' + D.tienDoView(d, 'con'));
      D.synced();
    }, function (e) { if (last && e.net) { D.shell('Con hôm nay', D.tienDoView(last, 'con')); return; } D.shell('Con hôm nay', D.errBox(e)); });
    D.autoSync(home);
  }
  function lichSu() {
    D.shell('Lịch sử báo bài', '<div class="card mut">Đang tải…</div>');
    D.api('phLichSuBB', D.phien().t).then(function (d) { D.shell('Lịch sử báo bài', D.lichSuView(d)); D.synced(); }, function (e) { D.shell('Lịch sử báo bài', D.errBox(e)); });
  }
  function lienHe() {
    D.shell('Liên hệ trung tâm', '<div class="card"><h2>DH CENTER · ANH GIÁO ĐỨC</h2><p class="mut">Mọi thắc mắc về việc học của con, quý phụ huynh liên hệ trực tiếp thầy qua kênh trung tâm đã thông báo.</p><p class="small mut">Học phí và tin nhắn hai chiều sẽ có ở giai đoạn sau, sau khi được duyệt.</p></div>');
  }
  D.start({
    app: 'parent', ten: 'DH PARENT', vaiTen: 'Phụ huynh', moTa: 'Theo dõi việc học của con tại DH CENTER', ver: 'parent-0.2.1', vai: ['ph'], giuLink: K,
    nav: [['#/', '🏠', 'Con hôm nay'], ['#/lich-su', '📚', 'Báo bài'], ['#/lien-he', '💬', 'Liên hệ'], ['#/thong-bao', '🔔', 'Thông báo'], ['#/cai-dat', '⚙️', 'Cài đặt']],
    loaiTB: ['Chuyên cần (con vào lớp / về)', 'Tiến độ bài tập của con', 'Thông báo của trung tâm về con'],
    routes: { '#/': home, '#/lich-su': lichSu, '#/lien-he': lienHe },
    boot: function () {   // mở từ link (?t=) hoặc link đã nhớ trên máy
      var q = new URLSearchParams(location.search).get('t'), t = maTuLink(q) || localStorage.getItem(K);
      if (!t) return false;
      D.loginPage('<p class="mut" style="text-align:center;margin:0">Đang mở thông tin của con…</p>');
      moLink(t).then(function (s) { D.datPhien(s); if (q) history.replaceState(null, '', location.pathname + '#/'); D.route(); },
        function (e) { if (q) history.replaceState(null, '', location.pathname); localStorage.removeItem(K); login(e.message); });
      return true;
    },
    login: function () { login(''); }
  });
  function login(loi) {
    D.loginPage('<h2 style="margin-top:0">Quý phụ huynh</h2><p class="small mut">Bấm vào <b>link phụ huynh thầy đã gửi</b>, hoặc dán link đó vào ô dưới. Không cần tài khoản – ứng dụng chỉ mở đúng con của link.</p>' +
      '<label for="lk">Link phụ huynh của con</label><input id="lk" placeholder="https://…/exec?p=ph&t=…" autocomplete="off"><div class="err" id="err">' + D.esc(loi) + '</div><button class="btn block" id="go">Mở</button>');
    D.onLogin(function () { var t = maTuLink(D.val('lk')); if (!t) return Promise.reject(new Error('Link không đúng dạng. Hãy dán nguyên link thầy đã gửi.')); return moLink(t); });
  }
})();

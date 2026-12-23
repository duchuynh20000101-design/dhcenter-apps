/* DH CENTER CORE – cấu hình môi trường dùng chung cho 5 ứng dụng.
   localhost → máy chủ giả lập (tools/pwa_mock_server.js); ?may=gas hoặc nơi khác → deployment TEST HS (Sheet vận hành THỬ).
   KHÔNG có địa chỉ deployment vận hành (MAIN) trong tệp này. */
(function () {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), q = new URLSearchParams(location.search);
  var TEST_GAS = 'https://script.google.com/macros/s/AKfycbwk8nKv_CtOVRjSmtvFhUTkY-pn16pLOxuPnuWtXn5Bee88TmsrmHE6hAk8RsQws68l/exec';
  var gia = local && q.get('may') !== 'gas';
  window.DHC_CFG = {
    core: 'core-0.2.0',
    moiTruong: gia ? 'GIẢ LẬP (máy này)' : 'TEST (Sheet THỬ)',
    api: gia ? 'http://localhost:4890/exec' : TEST_GAS,
    /* Khoá công khai VAPID: CHƯA KÍCH HOẠT (W-01 chờ duyệt). Rỗng = nút "Bật thông báo" bị khoá. */
    vapid: ''
  };
})();

// ============================================================================
// BẾP 1 NỒI — CẤU HÌNH ĐỒNG BỘ ĐÁM MÂY (FIREBASE AUTH + CLOUD FIRESTORE)
// ============================================================================
// Chủ ứng dụng chỉ cần điền 1 lần duy nhất cấu hình Firebase Web App tại đây
// trước khi đưa thư mục lên Netlify / GitHub Pages / Vercel.
// Người dùng cuối KHÔNG cần cấu hình gì — chỉ cần bấm "Đăng nhập bằng Google"
// hoặc "Tạo mã đồng bộ gia đình" (1 chạm) để đồng bộ thời gian thực đa thiết bị.
//
// Lưu ý bảo mật: Các khóa Web Config dưới đây là public theo thiết kế Firebase;
// quyền truy cập dữ liệu được bảo vệ bằng Firestore Security Rules (xem hướng dẫn).
(function (root) {
  root.BEP_CLOUD_CONFIG = {
    apiKey: '',
    authDomain: '',
    projectId: '',
    appId: ''
  };
})(typeof window !== 'undefined' ? window : globalThis);

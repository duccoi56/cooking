# Hướng dẫn Đóng gói & Tự động Cập nhật — Bếp 1 Nồi (v8.4.0)

Gói này đã được đóng gói sẵn chuẩn **PWA (Progressive Web App)** để cài thẳng lên màn hình chính iPhone / Android / máy tính và **tự động phát hiện khi có bản cập nhật mới**.

## 1. Cấu trúc gói ứng dụng
- `index.html`: Toàn bộ ứng dụng Bếp 1 Nồi (100 món ăn + 100 ảnh nhúng sẵn + giao diện kiểm tra cập nhật).
- `manifest.webmanifest`: Cấu hình tên ứng dụng, màu chủ đạo `#C83E2B` và bộ biểu tượng.
- `sw.js`: Service Worker hỗ trợ mở nhanh, dùng được khi mất mạng và tự động tải bản mới ở nền.
- `version.json`: Tệp khai báo số phiên bản mới nhất để ứng dụng tự đối chiếu.
- `icons/`: Bộ 4 icon chuẩn kích thước (`512px`, `192px`, `180px` cho iOS, `32px` favicon).

## 2. Đưa lên mạng miễn phí trong 2 phút (để cài lên điện thoại)
Chọn một trong 3 cách miễn phí dưới đây (đều hỗ trợ HTTPS để PWA & tự động cập nhật chạy mượt):
1. **Netlify Drop (nhanh nhất, không cần biết code)**: Giải nén file `.zip`, truy cập `https://app.netlify.com/drop` và kéo thả cả thư mục `bep-1-noi-pwa` vào. Bạn sẽ nhận ngay một đường link `https://...netlify.app`.
2. **GitHub Pages**: Tạo kho (repository) mới trên GitHub, tải toàn bộ file trong thư mục lên nhánh `main`, vào **Settings → Pages → Deploy from branch (main)**.
3. **Vercel / Cloudflare Pages**: Kết nối thư mục hoặc kéo thả trực tiếp tương tự Netlify.

## 3. Cài ra màn hình chính điện thoại (có icon Bếp 1 Nồi)
- **Trên Android (Chrome)**: Mở đường link vừa tạo → bấm nút **Cài ra màn hình chính** trong mục **Bếp nhà** (hoặc menu trình duyệt → *Cài đặt ứng dụng*).
- **Trên iPhone (Safari)**: Mở đường link bằng Safari → bấm nút **Chia sẻ (Share)** ở cạnh dưới → chọn **Thêm vào MH chính (Add to Home Screen)**.

## 4. Cách phát hành bản cập nhật tự động sau này
Mỗi khi bạn sửa công thức hoặc nâng cấp lên bản mới (ví dụ `8.5.0`), chỉ cần làm đúng 3 bước:
1. Cập nhật file `index.html` mới (và đổi `const APP_VERSION = '8.5.0';` bên trong `index.html`).
2. Đổi `CACHE_NAME = 'bep-1-noi-v8.5.0'` trong `sw.js`.
3. Đổi `"version": "8.5.0"` và ghi chú mới trong `version.json`, sau đó tải đè lên host.

👉 Tất cả điện thoại đã cài ứng dụng sẽ **tự động kiểm tra mỗi khi mở app (và mỗi 30 phút)**, hiện thanh thông báo *"Có bản mới v8.5.0 — Cập nhật"*. Người dùng bấm 1 chạm là lên bản mới ngay mà **không mất món đã lưu, thực đơn tuần hay đồ trong tủ lạnh**.

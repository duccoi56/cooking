# Hướng dẫn Đóng gói & Thiết lập Đồng bộ — Bếp 1 Nồi (v15.3.9)

Gói này đã hoàn thiện trọn bộ **3 giai đoạn nâng cấp**: kiến trúc tách mô-đun dữ liệu nhẹ gọn, **True Offline PWA**, lưu trữ **IndexedDB**, điều khiển **Lệnh nói rảnh tay**, **Giải cứu tủ lạnh**, **Chia sẻ Link & Mã QR ngoại tuyến (v1–v10 chuẩn ISO/IEC 18004)** và **Đồng bộ Đám mây Thời gian thực (Đăng nhập Google 1 chạm hoặc Mã đồng bộ gia đình)**.

## 1. Cấu trúc gói ứng dụng
- `index.html`: Giao diện HTML ngữ nghĩa (tự hoạt động offline, tự động hợp nhất dữ liệu khi đồng bộ).
- `data/recipes-data.js`: Kho dữ liệu 200 công thức, macro dinh dưỡng & tủ lạnh tách riêng.
- `data/qr-mini.js`: Bộ tạo mã QR chuẩn ISO/IEC 18004 (v1–v10) chạy 100% ngoại tuyến.
- `data/cloud-config.js`: Cấu hình Firebase Web App (chủ app điền 1 lần duy nhất).
- `images/`: 200 ảnh món ăn định dạng `.webp` tải lười (`lazy loading`) và cache riêng biệt.
- `icons/`: Bộ 5 icon chuẩn PWA (`512px`, `192px`, `180px`, `32px`, `brand-logo.webp`).
- `sw.js`, `manifest.webmanifest`, `version.json`: Cấu hình PWA & tự động cập nhật.
- `qa-check.js`: Bộ kiểm định tự động **14 cửa** không cần cài thư viện ngoài.

## 2. Kích hoạt Đồng bộ Google 1 chạm & Mã đồng bộ gia đình (Miễn phí với Firebase Spark)
1. Vào [Firebase Console](https://console.firebase.google.com/) → **Create project** (gói Spark miễn phí).
2. Vào **Authentication → Sign-in method** → bật cả **Google** và **Anonymous** (dùng cho chế độ *Mã đồng bộ gia đình* không cần tài khoản Google).
   - Ở mục **Authentication → Settings → Authorized domains**, thêm tên miền triển khai của bạn (ví dụ `ten-app.netlify.app`).
3. Vào **Firestore Database → Create database** (chọn vùng `asia-southeast1`) → mở tab **Rules** và dán bộ quy tắc bảo mật sau:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 1) Đồng bộ riêng tư theo tài khoản Google (chỉ đúng chủ tài khoản đọc/ghi)
    match /users/{uid}/sync/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    // 2) Đồng bộ theo Mã đồng bộ gia đình (tên phòng là SHA-256 của mã 12 ký tự)
    match /syncRooms/{roomHash} {
      allow get: if request.auth != null && roomHash.size() == 64;
      allow create, update: if request.auth != null
        && roomHash.size() == 64
        && request.resource.data.keys().hasOnly(['app', 'version', 'mode', 'updatedAt', 'data'])
        && request.resource.data.app == 'Bep1Noi';
    }
  }
}
```
4. Vào **Project Settings → General → Your apps → Add Web App**, sao chép 4 giá trị `apiKey`, `authDomain`, `projectId`, `appId` dán vào tệp **`data/cloud-config.js`**. Từ đó mọi người dùng chỉ cần bấm **Đăng nhập bằng Google** hoặc **Tạo mã đồng bộ** là đồng bộ thời gian thực trên mọi máy!

## 3. Triển khai miễn phí lên mạng (HTTPS)
Kéo thả **nguyên thư mục `bep-1-noi-pwa`** lên:
1. **Netlify Drop**: `https://app.netlify.com/drop`
2. **GitHub Pages**: Tải lên nhánh `main` → **Settings → Pages**.
3. **Vercel / Cloudflare Pages**: Kéo thả trực tiếp hoặc kết nối Git.

## 4. Kiểm định tự động 14 cửa trước khi phát hành
```bash
node qa-check.js
```
Khi màn hình báo **`KẾT QUẢ: ĐẠT 14/14 CỬA (0 LỖI) — SẴN SÀNG PHÁT HÀNH!`**, bản đóng gói đã sẵn sàng phát hành.


## Kiến trúc mô-đun Web tĩnh Zero-Build (từ v15.1.0)
- `index.html`: Giao diện HTML thuần ngữ nghĩa (~140 KB), không còn khối `<style>` hay `<script>` lớn nội tuyến.
- `assets/tailwind-static.css` + `assets/app.css`: Toàn bộ CSS tĩnh cục bộ.
- `js/boot-shell.js`: Hiển thị khung món ăn tức thì từ `data/recipes-index.js`.
- `js/core/storage.js`: Lớp lưu trữ IndexedDB (`window.Bep1NoiDB`).
- `js/core/search.js`: Tìm kiếm tiếng Việt không dấu, từ đồng nghĩa & kiểm tra URL ảnh an toàn (`window.BepCore`).
- `js/core/culinary-engine.js`: Bộ tri thức ẩm thực, thay thế nguyên liệu, cứu món, dấu hiệu giác quan & phân quầy (`window.BepCulinary`).
- `js/core/share-crypto.js`: Mã hóa link/QR chia sẻ ngoại tuyến & mã đồng bộ gia đình (`window.BepShare`).
- `js/app.js`: Bộ điều khiển ứng dụng chính (trạng thái, bếp từ, lịch tuần, giọng nói, PWA).
- Không cần `npm install` hay biên dịch: kéo thả trực tiếp thư mục lên Netlify Drop, GitHub Pages, Cloudflare Pages hoặc Vercel.


## Lớp tính năng mở rộng Zero-Build (từ v15.1.0)
- `js/features/smart-picker.js`: Hộp thoại "Hôm nay ăn gì?" lọc theo thời gian, gu vị, tủ lạnh và tránh lặp món nấu trong 3 ngày gần đây.
- `js/features/shortcuts.js`: Phím tắt bàn phím cho Hub (`/`, `S`, `Esc`) và Cook Mode (`ArrowLeft`/`ArrowRight`/`Space`, `T`, `R`, `D`).
- `js/features/print-export.js`: In phiếu công thức / giỏ đi chợ tiết kiệm mực (`@media print`) và điều hướng sâu từ PWA Shortcuts (`#open=picker|planner|shopping|pantry`).

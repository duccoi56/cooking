# Hướng dẫn Đóng gói & Thiết lập Đồng bộ — Bếp 1 Nồi (v16.1.0)

Gói này đã hoàn thiện trọn bộ **3 giai đoạn nâng cấp**: kiến trúc tách mô-đun dữ liệu nhẹ gọn, **True Offline PWA**, lưu trữ **IndexedDB**, điều khiển **Lệnh nói rảnh tay**, **Giải cứu tủ lạnh**, **Chia sẻ Link & Mã QR ngoại tuyến (v1–v10 chuẩn ISO/IEC 18004)** và **Đồng bộ Đám mây Thời gian thực (Đăng nhập Google 1 chạm hoặc Mã đồng bộ gia đình)**.

## 1. Cấu trúc gói ứng dụng
- `index.html`: Giao diện HTML ngữ nghĩa (tự hoạt động offline, tự động hợp nhất dữ liệu khi đồng bộ).
- `data/recipes-data.js`: Kho dữ liệu 200 công thức, macro dinh dưỡng & tủ lạnh tách riêng.
- `data/qr-mini.js`: Bộ tạo mã QR chuẩn ISO/IEC 18004 (v1–v10) chạy 100% ngoại tuyến.
- `data/cloud-config.js`: Cấu hình Firebase Web App (chủ app điền 1 lần duy nhất).
- `images/`: 200 ảnh món ăn định dạng `.webp` tải lười (`lazy loading`) và cache riêng biệt.
- `icons/`: Bộ 5 icon chuẩn PWA (`512px`, `192px`, `180px`, `32px`, `brand-logo.webp`).
- `sw.js`, `manifest.webmanifest`, `version.json`: Cấu hình PWA & tự động cập nhật.
- `qa-check.js`: Bộ kiểm định tự động **15 cửa** không cần cài thư viện ngoài.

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

## 4. Kiểm định tự động 15 cửa trước khi phát hành
```bash
node qa-check.js
```
Khi màn hình báo **`KẾT QUẢ: ĐẠT 15/15 CỬA (0 LỖI) — SẴN SÀNG PHÁT HÀNH!`**, bản đóng gói đã sẵn sàng phát hành.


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


## 5. Tính năng & bản vá v16.1.0 (từ nền tảng v16.0.0) (Audio AI, Hẹn giờ đa mốc & Ghi âm rảnh tay)
- **Chuẩn hóa văn bản đọc (`js/core/speech-normalizer.js`)**: Tự chuyển `°C`, `W`, `g`, `ml`, `1/2`, `1–2 phút` sang tiếng Việt tự nhiên, tách câu ngắn không dùng RegExp lookbehind (tương thích Safari < 16.4).
- **Giọng đọc AI ngoại tuyến Piper WASM (`js/features/tts-engine.js` + `js/workers/tts-worker.js`)**:
  - Chạy trong Web Worker ở chế độ **single-thread WASM (`numThreads = 1`)**, không cần header `COOP/COEP` nên giữ nguyên khả năng Đăng nhập Google Firebase Auth trên GitHub Pages/Netlify.
  - Tải theo yêu cầu trong **Bếp nhà mình → Giọng đọc AI ngoại tuyến (Piper)** (`vi_VN-vais1000-medium` hoặc `vi_VN-25hours_single-low`, ~63 MB), lưu bền trong kho cache `bep-1-noi-models-v1` (không bị xóa khi cập nhật ứng dụng).
  - Hỗ trợ phát nối tiếp từng câu (streaming), tổng hợp trước bước tiếp theo (Lookahead), chỉnh tốc độ `0.85x–1.25x`, tạm dừng/tiếp tục đọc và tự động fallback về `speechSynthesis` khi chưa tải model.
- **Hẹn giờ đa mốc & Báo thức bền vững**: Nhắc mốc 50% (timer ≥ 5 phút), 1 phút (≥ 3 phút), 30 giây, đếm ngược 5 giây cuối; lặp chuông báo khi hết giờ kèm nút **Tắt chuông / +1 phút**, lưu bền vào `localStorage` và hỗ trợ Thông báo nền (`Notification API`).
- **Hệ thống Ghi âm & 15 lệnh nói chống nhiễu (`js/features/voice-controller.js`)**:
  - Half-Duplex tự chống nghe lại giọng đọc của app, `interimResults` tức thì, duyệt `maxAlternatives = 3` + từ điển đồng âm tiếng Việt.
  - Thanh sóng âm VU meter, chế độ gọi **"Bếp ơi"** chống nhiễu bếp, nút **Giữ nói (Push-to-Talk)** loại bỏ tiếng bíp lặp trên Android.
  - 15 nhóm lệnh: *"Bước tiếp"*, *"Quay lại"*, *"Sang bước [số]"*, *"Đánh dấu xong"*, *"Đọc lại"*, *"Đọc nguyên liệu"*, *"Lửa bao nhiêu"*, *"Đọc chậm lại / nhanh hơn"*, *"Hẹn giờ [X] phút"*, *"Thêm [X] phút"*, *"Còn bao lâu"*, *"Tạm dừng"*, *"Tắt chuông"*, *"Im lặng"*, *"Cứu món"*.
  - **Ghi chú giọng nói** (tối đa 30 giây/đoạn, `audio/webm;codecs=opus` trên Chrome/Android và tự động fallback `audio/mp4` trên Safari/iOS) lưu offline trong IndexedDB (`bep_1_noi_db` v2, store `voice_notes`).

## 6. Danh mục kiểm thử đa thiết bị trước khi phát hành
- **Chrome Android**: Kiểm tra tải gói giọng AI Piper (~63 MB), phát bước liên tục khi khóa màn hình/WakeLock, thử nút **Giữ nói (Push-to-Talk)** không kêu bíp lặp và thử báo thức hẹn giờ lặp.
- **Safari iOS**: Kiểm tra chạm đầu tiên mở khóa `AudioContext`, fallback mượt về giọng `Linh` nếu thiết bị ít RAM, kiểm tra ghi chú giọng nói phát lại chuẩn `audio/mp4`.

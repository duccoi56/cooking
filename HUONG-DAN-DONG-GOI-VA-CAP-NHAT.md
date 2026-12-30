# Hướng dẫn Đóng gói & Tự động Cập nhật — Bếp 1 Nồi (v12.0.0)

Gói này đã hoàn thiện trọn bộ **3 giai đoạn nâng cấp (v10.5 → v11.0 → v12.0)**: kiến trúc tách mô-đun dữ liệu nhẹ gọn, **True Offline PWA**, lưu trữ **IndexedDB**, điều khiển **Lệnh nói rảnh tay**, **Giải cứu tủ lạnh**, **Chia sẻ Link & Mã QR ngoại tuyến** và **Đồng bộ Google Drive AppData tùy chọn**.

## 1. Cấu trúc gói ứng dụng
- `index.html`: Giao diện & logic ứng dụng (~443 KB, giảm **93,4%** so với bản gốc 6,9 MB).
- `data/recipes-data.js`: Kho dữ liệu 100 công thức, macro dinh dưỡng & tủ lạnh tách riêng (dễ dàng mở rộng lên 200–300 món).
- `data/qr-mini.js`: Bộ tạo mã QR chuẩn ISO/IEC 18004 chạy 100% ngoại tuyến không cần server.
- `images/`: 100 ảnh món ăn định dạng `.webp` tải lười (`lazy loading`) và cache riêng biệt.
- `icons/`: Bộ 5 icon chuẩn PWA (`512px`, `192px`, `180px`, `32px`, `brand-logo.webp`).
- `sw.js`, `manifest.webmanifest`, `version.json`: Cấu hình PWA & tự động cập nhật.
- `qa-check.js`: Bộ kiểm định tự động **12 cửa** không cần cài thư viện ngoài.

## 2. Triển khai miễn phí lên mạng (HTTPS)
Kéo thả **nguyên thư mục `bep-1-noi-pwa`** (đầy đủ `data/`, `images/`, `icons/`) lên một trong các dịch vụ miễn phí:
1. **Netlify Drop**: `https://app.netlify.com/drop`
2. **GitHub Pages**: Tải lên nhánh `main` → **Settings → Pages**.
3. **Vercel / Cloudflare Pages**: Kéo thả trực tiếp hoặc kết nối Git.

## 3. Kiểm định tự động 12 cửa trước khi phát hành
```bash
node qa-check.js
```
Khi màn hình báo **`KẾT QUẢ: ĐẠT 12/12 CỬA (0 LỖI) — SẴN SÀNG PHÁT HÀNH!`**, bản đóng gói đã sẵn sàng đưa lên host.

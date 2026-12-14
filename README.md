# Đêm Đông Băng Giá - trang sự kiện Giáng Sinh GenPvP

Trang tĩnh giới thiệu sự kiện Noel của GenPvP (`mc.minerua.com`): cách vào, tiền sự kiện, bản đồ, hoạt động,
Battle Pass, Cửa Hàng Noel, lịch. Phần đầu trang là mô hình 3D (three.js) dựng từ map thật của server.

## Chạy và build

```
npm install
npm run dev      # http://localhost:5173
npm run build    # ra thư mục dist/
```

Vercel: chọn repo, Framework = Vite (đã ghi trong `vercel.json`), không cần biến môi trường.

## Sửa nội dung

- Số liệu (giá shop, quà Battle Pass, quà boss, lịch quà, cá...) nằm trong `src/data.js`, chép từ jar GenNoel.
  Đổi config trên server thì sửa ở đây cho khớp. Tên vật phẩm giữ nguyên mã màu của game (`&#RRGGBB`, `&l`).
- Chữ còn lại nằm trong `index.html`.

## Ảnh trong game

Thả ảnh vào `public/shots/` với đúng tên dưới đây (WebP, 16:9, khoảng 1280x720). Chưa có ảnh thì trang hiện khung chờ.

| Tên file | Ảnh |
|---|---|
| `hop-qua-roi.webp` | Hộp Quà Rơi, thấy dòng chữ trên hộp |
| `yeu-tinh.webp` | Các loại Yêu Tinh |
| `thu-linh-yeu-tinh.webp` | Thủ Lĩnh Yêu Tinh |
| `boss-yukio.webp` | Boss Yukio |
| `frostbound.webp` | Người mặc bộ Frostbound |

## Mô hình 3D

`public/models/*.bin.gz` chỉ chứa mặt block đã gộp và bảng màu (không có tên block), dựng bằng:

```
python tools/read_world.py <thư mục world> out.npz
python tools/mesh.py out.npz <client 1.21.11.jar> out.bin [x0 y0 z0 x1 y1 z1] [--no-down] [--quant 16] [--strip-flat 73]
gzip -9 out.bin
```

Vùng đã dùng (world `noel`): Quảng Trường `-200 -20 -200 200 300 240`, Thung Lũng Tuyết `-460 60 -780 -90 200 -450`
(`--strip-flat 73` bỏ nền world phẳng), Khu Boss `-20 90 -1110 140 290 -990`. Góc camera mỗi khu: `ZONES` trong `src/data.js`.

Ảnh tĩnh (phần đầu trang, thẻ bản đồ, ảnh xem trước link) chụp bằng `tools/shot.sh` với `?shot=<khu>`.

Trang không liên kết với Mojang hay Microsoft.

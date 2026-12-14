# Đêm Đông Băng Giá - trang sự kiện Giáng Sinh GenPvP

Trang tĩnh giới thiệu sự kiện Noel của GenPvP (`mc.minerua.com`): cách vào, tiền sự kiện, bản đồ, hoạt động,
Battle Pass, Cửa Hàng Noel, lịch. Mục Bản đồ 3D (three.js) dựng từ map thật của server; quái, boss và hộp quà
là ảnh xoay 360 độ.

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
| `frostbound.webp` | Người mặc bộ Frostbound |

## Vị trí Hộp Quà Rơi

Lấy `plugins/GenNoel/data.db` trên server rồi chạy `python tools/gift_spots.py data.db`, dán dòng in ra thay
`GIFT_SPOTS` trong `src/data.js`. Có dữ liệu thì phần Hộp Quà Rơi hiện nút xem các chỗ có hộp trên bản đồ 3D.

## Ảnh xoay quái, boss, hộp quà

`public/img/xoay/*.webp` là ảnh ghép nhiều góc (kéo để xoay). Model gốc là hàng mua (Littleroom, Amonde, gói
Christmas): KHÔNG đưa lên repo hay web, chỉ chép vào `.work/models/` để chụp:

```
python -m http.server 5320      # ở thư mục NoelWeb, để Chrome đọc model
sh tools/models/all.sh
```

Nguồn: `Boss/Yukio-GenPvP/.../lrd_yukio.bbmodel`, `GenNoel/Mob/*/am_goblin_*.bbmodel`, hộp quà
`noeldecor:*_big_present` và `christmaspack:christmasbox1-3` (model Java .json + .png cùng tên).

## Mô hình 3D

`public/models/*.bin.gz` chỉ chứa mặt block đã gộp và bảng màu (không có tên block), dựng bằng:

```
python tools/read_world.py <thư mục world> out.npz
python tools/mesh.py out.npz <client 1.21.11.jar> out.bin [x0 y0 z0 x1 y1 z1] [--no-down] [--quant 16] [--strip-flat 73] [--cut x0 z0 x1 z1]
gzip -9 out.bin
```

Vùng đã dùng (world `noel`): Quảng Trường `-200 -20 -200 200 300 240`, Thung Lũng Tuyết `-460 60 -780 -90 200 -450`
(`--strip-flat 73` bỏ nền world phẳng, `--cut -200 -550 -100 -450` bỏ làng dân làng), Khu Boss `-20 90 -1110 140 290 -990`. Góc camera mỗi khu: `ZONES` trong `src/data.js`.

Ảnh tĩnh (phần đầu trang, thẻ bản đồ, ảnh xem trước link) chụp bằng `tools/shot.sh` với `?shot=<khu>`.

Trang không liên kết với Mojang hay Microsoft.

---
title: "Bounce Remake: chơi lại game Bounce ngay trên trình duyệt"
categories: [game]
tags: [Godot, Bounce, WebAssembly, game]
description: "Bản làm lại game quả bóng nảy Bounce bằng Godot 4.7, xuất ra web và chơi ngay trong bài: 11 màn, hơn 40 loại vật thể."
---

Bounce là game quả bóng đỏ nảy qua từng màn, quen thuộc với nhiều người từ thời điện thoại Nokia. **Bounce Remake** làm lại game này bằng Godot 4.7 và xuất ra bản web, nên có thể chơi ngay bên dưới, không cần cài đặt gì.

<!--more-->

{% include game-embed.html src="/assets/games/bounce-remake/" title="Bounce Remake" poster="/assets/games/bounce-remake/bounce-remake.apple-touch-icon.png" size="47 MB" %}

> Bấm vào khung game một lần để game nhận bàn phím. Trên điện thoại nên chọn **Toàn màn hình** hoặc **Mở trong tab mới** để khung chơi rộng hơn.

<!-- TODO: thêm mục "Điều khiển" (phím / chạm) -->

## Trong game có gì

- **11 màn chơi**, chọn màn từ menu. Qua màn thì có thể sang màn tiếp, chơi lại hoặc về menu; giữa chừng có thể tạm dừng, chơi lại màn hoặc bật/tắt âm thanh.
- **Hơn 40 loại vật thể** trong các màn, gồm:
  - vòng lớn, vòng nhỏ (đứng và nằm ngang), điểm lưu (checkpoint), mạng, xu, trái cây và cổng thoát;
  - gai cố định, gai di chuyển, gai hẹn giờ, nhũ đá, con lắc;
  - bơm bóng to, xì bóng nhỏ, vùng đổi trọng lực, băng, bùn, gió, lò xo, bệ nhảy, ô tăng tốc, cổng dịch chuyển;
  - công tắc và cửa, thùng, gạch, gạch vỡ, tảng đá, bệ di chuyển, ống, vùng tối;
  - quái đi tuần và quái đuổi theo bóng.

## Thông số kỹ thuật

| Mục | Giá trị |
|---|---|
| Engine | Godot 4.7, renderer GL Compatibility (WebGL 2) |
| Độ phân giải gốc | 1280×720, co giãn kiểu `canvas_items` / `expand` nên lấp đầy mọi khung hình |
| Vật lý | 120 tick/giây |
| Thiết kế màn | Vẽ bằng Tiled, nhập vào Godot qua addon YATI |
| Bản web | `bounce-remake.wasm` 37,9 MB + `bounce-remake.pck` 8,9 MB |
| Trình duyệt cần có | WebGL 2, trang chạy qua HTTPS |

Bản xuất web này **không bật thread**, nên không cần header `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy`. Nhờ vậy game chạy thẳng trên GitHub Pages, vốn không cho đặt header riêng.

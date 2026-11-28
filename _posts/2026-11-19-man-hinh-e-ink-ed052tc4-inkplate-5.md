---
title: "Tìm hiểu màn e-ink ED052TC4 (5,17\", 720×1280) và thiết kế tham khảo Inkplate 5 Gen2"
categories: [pcb, esp32]
tags: [e-ink, ED052TC4, Inkplate, EPDiy, ESP32, TPS65186]
description: "Thông số panel ED052TC4, những điểm cần kiểm tra khi mua, thiết kế phần cứng mở Inkplate 5 Gen2 và ước lượng tốc độ khi chạy giả lập Game Boy."
---

ED052TC4 là panel e-ink 5,17 inch của E Ink Holdings, độ phân giải 720×1280. Nó đáng chú ý vì có sẵn một thiết kế tham khảo mã nguồn mở là Inkplate 5 Gen2 của Soldered. Bài này tổng hợp thông số, các bẫy khi mua hàng và ước lượng tốc độ nếu dùng màn này để chơi game.

<!--more-->

## Thông số panel

| Mục | Giá trị |
|---|---|
| Kích thước | 5,17", 720×1280 (dọc), ~284 ppi |
| Công nghệ | E Ink Carta, không đèn, không cảm ứng |
| Vùng hiển thị (AA) | 64,44 × 114,56 mm |
| Kích thước ngoài | 69,14 × 124,59 × 0,68 mm |
| Giao tiếp | Song song, VDD 3,3 V |
| Đầu nối | 50 chân, WP27D-P050VA3 |
| Nhiệt độ hoạt động | 0–50 °C |

Thư viện Inkplate dùng hướng ngang 1280×720. Datasheet công khai có trên trang Data Modul (bản V2.0, 30/11/2017).

> Về nhiệt độ: tài liệu của Soldered ghi 0–50 °C, trong khi một số nơi bán ghi −30…+85 °C. Nên tin datasheet.

Màn có cùng độ phân giải với LCD YDP500BT004 (720×1280) và kích thước vùng hiển thị gần nhau (LCD là 61,78 × 109,85 mm). Vì vậy có thể dùng chung một giao diện người dùng cho cả hai.

### Khi mua hàng

- Taobao có hàng "瑕疵" (hàng lỗi, giá rẻ), đủ để thử nghiệm.
- Có tin bán ghi sai độ phân giải 1280×960. Phải xác nhận lại là **1280×720** và tránh màn có vệt dài.
- EPDiy (board v5 trở lên) ghi "should work" với panel này, nhưng chưa ai xác nhận đã test.

## Inkplate 5 Gen2 — thiết kế tham khảo mở

Các khối chính:

- **ESP32-WROVER-E** lái panel trực tiếp qua bus song song.
- **PCAL6416A** mở rộng GPIO.
- **CH340C** USB-UART, khe **microSD**.
- IC nguồn e-ink TI dòng **TPS65186** (có đầu vào NTC để bù nhiệt).
- IC sạc pin Microchip (dòng Inkplate dùng MCP73831).

Tốc độ đo bằng thư viện Inkplate trên ESP32 đời đầu: full refresh 0,99 s, partial 0,22 s (khoảng 5 fps). Hỗ trợ chế độ 1 bit và 3 bit (đen, trắng và 6 mức xám).

Toàn bộ phần cứng được công bố: KiCad (schematic + PCB), PDF schematic 6 trang, BOM, gerber, STEP. Repo: `SolderedElectronics/Soldered-Inkplate-5-Gen2-hardware-design` trên GitHub. Pinout 50 chân nằm trong schematic.

## Chơi game trên e-ink?

Dự án PaperBoy S3 (M5PaperS3, panel ED047TC1 960×540) chạy được giả lập Game Boy với hệ số phóng ×3 (480×432). Áp dụng cho ED052TC4:

| Phóng | Độ phân giải | Dữ liệu so với PaperBoy | Ước lượng |
|---|---|---|---|
| ×3 | 480×432 | ≈ 1× | Tương đương PaperBoy |
| ×4 | 640×576 | ≈ 1,8× | Chậm hơn rõ |

Đây là ước lượng, chưa đo. Nút thắt là tốc độ đẩy dữ liệu vào panel chứ không phải CPU, nên ×3 là lựa chọn hợp lý.

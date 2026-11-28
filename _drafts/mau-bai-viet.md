---
# MẪU BÀI VIẾT — copy file này vào thư mục _posts/ và đổi tên thành
#   NĂM-THÁNG-NGÀY-ten-khong-dau.md   (ví dụ 2026-12-01-uart-dma-stm32.md)
# Bài trong _drafts/ KHÔNG hiện lên blog.
title: "Tiêu đề bài viết"
categories: [zephyr]           # một hoặc nhiều khoá trong _data/categories.yml:
                               #   MCU: stm32, nxp, esp32 · RTOS: zephyr, freertos
                               #   Embedded: embedded-linux, embedded-android, yocto
                               #   PCB: pcb, kicad, easyeda · khác: project, game
# series: "Học Zephyr RTOS từ đầu"   # tuỳ chọn: các bài cùng tên series thành một loạt bài
tags: [devicetree, UART]
description: "Một hai câu tóm tắt, hiện ở trang chủ và khi chia sẻ link."
# image: /assets/img/bai-viet/anh-dai-dien.jpg   # tuỳ chọn: ảnh đại diện riêng
# last_modified_at: 2026-12-05                   # tuỳ chọn: ngày cập nhật
---

Đoạn mở đầu ngắn. Phần này hiện ở trang chủ nếu không có "description".

<!--more-->

## Tiêu đề mục

Viết bằng Markdown: **in đậm**, *in nghiêng*, `code ngắn`, [liên kết](https://example.com).

### Chèn ảnh

Đặt ảnh vào assets/img/bai-viet/ rồi viết:

![Mô tả ảnh]({{ '/assets/img/bai-viet/ten-anh.jpg' | relative_url }})

### Chèn code

Ghi tên ngôn ngữ sau ba dấu ` để tô màu và hiện nhãn:
c, cpp, shell, console, yaml, cmake, python, make, diff, ini, json.
Devicetree, Kconfig, BitBake có thể không được tô màu nhưng vẫn hiện nhãn đúng.

```c
HAL_UART_Receive_DMA(&huart2, rx_buf, sizeof(rx_buf));
```

```console
$ west build -b nucleo_f411re samples/basic/blinky
$ west flash
```

```dts
&usart2 {
    status = "okay";
    current-speed = <115200>;
};
```

### Bảng

| Linh kiện | Giá trị | Ghi chú |
|---|---|---|
| R1 | 10k | kéo lên |

> Ghi chú hoặc cảnh báo đặt trong khung này.

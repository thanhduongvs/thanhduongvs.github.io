---
title: "Mạch bật/tắt nguồn bằng một nút nhấn cho ESP32-S3 + e-ink, dùng flip-flop 74LVC1G74"
categories: [pcb, esp32]
tags: [ESP32-S3, soft-latch, 74LVC1G74, 74LVC2G17, low-power]
description: "So sánh ba phương án bật/tắt nguồn (soft-latch rời, công tắc gạt, flip-flop) và chi tiết phương án flip-flop: sơ đồ, bảng trạng thái, firmware và dòng tiêu thụ khi tắt."
---

Thiết bị chạy pin với màn e-ink cần một nút POWER hoạt động như điện thoại: nhấn để bật, nhấn để tắt. Khi tắt, mạch phải gần như không tốn dòng. Bài này so sánh ba phương án đã thử và đi sâu vào phương án cuối: dùng flip-flop D **74LVC1G74** để giữ trạng thái nguồn rõ ràng, dòng khi tắt dưới 1 µA.

<!--more-->

> Ký hiệu linh kiện trong bài theo bản thiết kế ban đầu (U8, U10, U11, Q60…). Trong schematic hiện tại các linh kiện đã được đánh số lại; bảng gán chân ở cuối bài là bản mới nhất.

## Ba phương án

| Phương án | Ý tưởng | Ưu điểm | Nhược điểm |
|---|---|---|---|
| v2 — soft-latch rời | EN của LDO = OR-diode của KEY, PWR_HOLD, RTC_WAKE | RTC bật được máy | Nhiều linh kiện, treo máy phải giữ RESET ≥ 6 s |
| v3 — công tắc gạt | SPDT thay nút nhấn | Đơn giản nhất | RTC không bật máy được; firmware không tự tắt hẳn |
| **v4 — flip-flop** | 74LVC1G74 đảo trạng thái mỗi lần nhả nút | Trạng thái rõ ràng, ESP reset không mất nguồn | Thêm 2 IC logic nhỏ |

## Phương án v4: flip-flop

### Chống dội nút và reset khi cấp nguồn — 74LVC2G17

U10 là cổng Schmitt kép (SOT-23-6), mỗi kênh một việc:

- **Kênh 1, chống dội:** R70 100k kéo BTN_N lên PWR_SYS, nút S6 nối xuống GND, R71 10k + C70 1 µF vào 1A (chân 1). Đầu ra 1Y (chân 6) là `CLK_DB`. Flip-flop đảo khi **nhả** nút, trễ khoảng 0,1 s.
- **Kênh 2, reset khi cấp nguồn:** R72 1M + C71 1 µF (τ ≈ 1 s) vào 2A (chân 3). Đầu ra 2Y (chân 4) là `CLR_N`. Q60 AO3400A (gate = PWR_OFF, R64 100k) xả C71 khi firmware tắt máy.

### Flip-flop — 74LVC1G74

Chân U11 (gói DCU): CLK = 1, D = 2, Q̄ = 3, GND = 4, Q = 5, CLR̅ = 6, PRE̅ = 7, VCC = 8.

- Nối Q̄ về D để flip-flop đảo trạng thái mỗi cạnh lên của CLK.
- Q nối thẳng vào EN của bộ ổn áp U8.
- **PRE_N:** R73 1M kéo lên PWR_SYS; Q61 AO3400A (gate = PWR_HOLD, R74 100k kéo xuống) kéo PRE_N thấp để **khoá Q = 1** khi ESP đang chạy. Nhờ vậy ESP reset, OTA hay panic cũng không mất nguồn.
- **PWR_KEY** (để firmware đọc nút) lấy qua D61 1N4148WS (cathode nối BTN_N) + R52 100k kéo lên P3V3. Nên thêm diode ESD trên BTN_N, đặt sát S6.

### Firmware

Khi boot: `PWR_OFF = 0`, `PWR_HOLD = 1`. Khi tắt: dọn dẹp xong, chờ người dùng nhả nút, nhả PWR_HOLD, đợi 1 ms rồi mới bật PWR_OFF. **Không bao giờ để PRE_N và CLR_N cùng ở mức thấp.**

```c
#include "driver/gpio.h"
#include "esp_rom_sys.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

#define PIN_PWR_HOLD  GPIO_NUM_11
#define PIN_PWR_OFF   GPIO_NUM_12
#define PIN_PWR_KEY   GPIO_NUM_13   // mức thấp khi đang nhấn nút

void power_init(void)
{
    gpio_set_direction(PIN_PWR_HOLD, GPIO_MODE_OUTPUT);
    gpio_set_direction(PIN_PWR_OFF,  GPIO_MODE_OUTPUT);
    gpio_set_direction(PIN_PWR_KEY,  GPIO_MODE_INPUT);
    gpio_set_level(PIN_PWR_OFF, 0);
    gpio_set_level(PIN_PWR_HOLD, 1);   // khoá Q = 1 qua PRE_N
}

void power_off(void)
{
    /* lưu dữ liệu, vẽ màn hình "Đã tắt" lên e-ink ... */

    while (gpio_get_level(PIN_PWR_KEY) == 0) {
        vTaskDelay(pdMS_TO_TICKS(10));  // chờ nhả nút, tránh flip-flop đảo lại
    }
    gpio_set_level(PIN_PWR_HOLD, 0);   // thả PRE_N
    esp_rom_delay_us(1000);            // PRE_N lên hẳn trước khi kéo CLR_N
    gpio_set_level(PIN_PWR_OFF, 1);    // xả C71 → CLR_N thấp → Q = 0 → mất nguồn
    for (;;) { }
}
```

Khi vào deep sleep, nhớ giữ mức chân bằng `gpio_hold_en()` cho PWR_HOLD và PWR_OFF. Nếu firmware treo: giữ RESET rồi bấm POWER (hàng 13 trong bảng dưới).

### Bảng trạng thái

Ký hiệu: H = PWR_SYS ở chân U11, 3,3 V ở chân ESP; ↑ = cạnh lên; "thả nổi" = ESP không điều khiển, điện trở kéo xuống giữ ở 0 V.

| # | Trạng thái | CLK | CLR̅ | PRE̅ | D=Q̄ | Q=EN | PWR_HOLD | PWR_OFF | PWR_KEY |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Vừa lắp pin (0–0,7 s) | ↑ ở 0,08 s, bị bỏ qua | L | H | H | L | 0 V | 0 V | 0 V |
| 2 | Tắt, đứng yên | H | H | H | H | L | 0 V | 0 V | 0 V |
| 3 | Tắt, đang nhấn | L | H | H | H | L | 0 V | 0 V | 0 V |
| 4 | Vừa nhả nút | ↑ | H | H | H→L | L→H | thả nổi | thả nổi | H |
| 5 | ESP đang boot | H | H | H | L | H | thả nổi | thả nổi | H |
| 6 | Đang chạy | H | H | L | L | H | 1 | 0 | H |
| 7 | Đang chạy, đang nhấn | L | H | L | L | H | 1 | 0 | L |
| 8 | Đang chạy, vừa nhả | ↑, bị bỏ qua | H | L | L | H | 1 | 0 | H sau 75 ms |
| 9 | Deep sleep | H | H | L | L | H | 1 (hold) | 0 (hold) | H |
| 10 | ESP reset / OTA / panic | H | H | H | L | H | thả nổi | thả nổi | H |
| 11 | Tắt, bước 1 | H | H | H | L | H | 0 | 0 | H |
| 12 | Tắt, bước 2 | H | L (~0,7 s) | H | H | L | 0 V | 1 → 0 V | → 0 V |
| 13 | Treo: giữ RESET + bấm POWER | ↑ | H | H | L→H | H→L | thả nổi | thả nổi | L→H |

Thời gian: CLK xuống sau khi nhấn ~9 ms; CLK lên sau khi nhả ~0,08–0,1 s; CLR̅ được thả sau ~0,7 s; PWR_KEY lên lại sau khi nhả ~75 ms.

### Dòng tiêu thụ

- Khi tắt: dưới 1 µA điển hình (U8 ~0,1 µA, U10/U11 ~0,1 µA mỗi IC, tối đa 10 µA).
- Khi chạy: thêm ~4 µA qua R73.
- Khi giữ nút: thêm 40 µA (máy tắt) hoặc 68 µA (máy chạy).

Có thể giảm còn 2 GPIO bằng cách gộp PWR_HOLD và PWR_OFF thành một chân PWR_CTL (kéo lên P3V3, thêm P-FET). Đánh đổi là mất cách ép tắt bằng RESET + POWER.

## Gán chân ESP32-S3 (bản chốt 16/11/2026)

- **Nguồn:** IO11 PWR_HOLD · IO12 PWR_OFF · IO13 PWR_KEY · IO10 ADC_VBAT (ADC1_CH9) · IO46 CTRL_ADC · IO14 USB_DET · IO3 STS_CHG
- **microSD:** IO4 D2 · IO5 D3 · IO6 CMD · IO7 CLK · IO15 D0 · IO16 D1 · IO17 CD
- **I2C / RTC:** IO8 SCL · IO18 SDA · IO9 RTC_INT
- **E-ink:** IO21 MOSI · IO38 MCLK · IO39 CS · IO40 DC · IO41 RST · IO42 BUSY
- **Nút bấm:** IO1 BTN1 · IO2 BTN2 · IO0 BOOT · EN RESET
- **Buzzer:** IO45 → Q9 (R53 100R, R54 100k kéo xuống)
- **USB:** IO19 D− · IO20 D+ (ESD: USBLC6-2SC6)
- **Debug:** IO43 TXD · IO44 RXD

Lưu ý chân strapping:

- IO46 (CTRL_ADC) phải luôn được kéo xuống. Không thêm điện trở kéo lên vào net này.
- IO45 (buzzer) phải luôn được kéo xuống qua R54.
- IO3 (STS_CHG) bị kéo lên lúc reset. An toàn vì GPIO3 chỉ chọn nguồn JTAG khi eFuse `STRAP_JTAG_SEL` đã ghi, nên **không được ghi eFuse này**.

---
title: "Review schematic board STM32F412 đo quang bằng LED UV: TIA, NTC, motor và bảo vệ"
categories: [stm32, pcb]
tags: [STM32F412, OPA2380, TIA, NTC, DRV8832, RS485, TVS]
description: "Ghi chép review schematic một board STM32F412CGU6 có LED UV-C/UV-A, hai kênh khuếch đại photodiode, đo nhiệt NTC, motor gạt và RS485 cách ly. Kèm công thức và code tính nhiệt độ."
---

Đây là ghi chép sau vài vòng review schematic một board đo quang dùng **STM32F412CGU6**: hai LED UV (255 nm và 365 nm), hai kênh khuếch đại xuyên trở (TIA) cho photodiode, đo nhiệt bằng NTC, motor gạt có cảm biến Hall và RS485 cách ly. Bài ghi lại các quyết định thiết kế, những lỗi đã sửa và vài công thức firmware cần dùng.

<!--more-->

## Tổng quan khối

- **Nguồn:** VIN cố định 12,0 V → LMR16030 → P5V0 → AMS1117-3.3.
- **LED UV:** EOLD-255-012 (UV-C) và MT3650W3-UV (UV-A), điện trở nối tiếp + MMBT3904, PWM từ TIM4_CH3/CH4 trên PB8/PB9.
- **Đo quang:** hai kênh TIA OPA2380, ADC PA3/PA4.
- **Nhiệt độ:** NTC 100k qua OPA333, ADC PA5.
- **Motor gạt:** DRV8832 + cảm biến Hall (PA0, TIM2_CH1).
- **Truyền thông:** RS485 cách ly CA-IS3642 + THVD1450 tự đảo chiều.
- **Lưu trữ:** EEPROM 24LC256 trên FMPI2C1.

## Vì sao giữ mạch LED dùng điện trở nối tiếp

Vì nguồn vào cố định 12 V ±5 %, sau diode chống ngược B340A (~0,4 V) còn khoảng 11,0–12,2 V. Khi đó điện trở nối tiếp cho dòng LED đủ ổn định, không cần driver dòng:

| LED | Điện trở | Dòng | Giới hạn |
|---|---|---|---|
| UV-C | R29 360 Ω | 14,2–17,5 mA (tối đa ~18,3 mA nếu Vf thấp 5,5 V) | < 20 mA |
| UV-A | R41 680 Ω | 10,9–12,6 mA (tối đa ~13,1 mA nếu Vf thấp 3,2 V) | < 15 mA |

Công suất tiêu tán trên điện trở khoảng 0,1 W.

### Diode nối tiếp đường base (D8, D17)

Đường điều khiển: GPIO → D8/D17 (RB521S30T1G) → 2,2 kΩ → base transistor. Diode này **cách ly chân STM32 khỏi phía 12 V** khi có sự cố (transistor chập C–B hoặc chập dây LED): dòng ngược bị chặn, không chảy vào GPIO.

Cái giá là sụt ~0,3 V: dòng base giảm từ 1,1 mA xuống ~0,93 mA. Transistor vẫn bão hoà ở 12–17 mA (β cưỡng bức ≈ 13–18). Nếu VDD chỉ còn 3,0 V thì Ib ≈ 0,8 mA, vẫn đủ.

Lưu ý: diode này **không** bảo vệ LED khỏi phân cực ngược. Muốn vậy cần thêm diode song song ngược với LED, đặt sát connector (RB521S30T1G, 1N4148WS hoặc BAS16).

## Khuếch đại photodiode (TIA)

- Rf = 6,6 MΩ, Cf = 2,2 pF (băng thông ~11 kHz). Lọc đầu ra 100 Ω + 1,1 µF (τ ≈ 110 µs).
- Photodiode: cathode vào đầu vào op-amp, anode về GND.
- **VBIAS ≈ 0,1 V** (330K / 10K / 100 nF): lúc tối đầu ra ≈ 0,1 V thay vì dính sát 0 V. Như vậy op-amp không bị bão hoà về rail, và firmware phân biệt được "tối" với "hỏng".
- Dòng quang tối đa ≈ 470 nA trước khi đầu ra chạm trần.

Quy trình đo trong firmware:

1. Tắt LED, đọc giá trị **dark**.
2. Bật LED, chờ ít nhất 1–2 ms, đọc giá trị **light**.
3. Tín hiệu = light − dark; dòng quang I = Δ/4095 × 3,3 V / 6,6 MΩ.
4. Nếu dark ≈ 0 V → báo lỗi (mất VBIAS hoặc hỏng mạch).

Board không có photodiode tham chiếu, nên độ trôi công suất LED theo nhiệt đi thẳng vào kết quả đo. Đây là điểm cần nhớ nếu muốn đo chính xác.

## Đo nhiệt độ bằng NTC

NTC 100 kΩ (B = 3950, giả định) mắc phân áp với R40 100 kΩ, qua tầng OPA333 có hệ số và offset để kéo dải −10…85 °C phủ gần hết dải ADC:

Vout = G·Vin − 3,3·R51/R52, với G = 1 + R51/R53 + R51/R52 = 1,204 và offset 0,430 V (R51 15K, R52 115K, R53 205K).

| Nhiệt độ | Vin | Vout |
|---|---|---|
| −10 °C | 0,48 V | 0,15 V |
| 0 °C | 0,76 V | 0,49 V |
| 25 °C | 1,65 V | 1,56 V |
| 50 °C | 2,43 V | 2,50 V |
| 85 °C | 2,98 V | 3,16 V |

Code chuyển giá trị ADC 12 bit sang °C:

```c
#include <math.h>
#include <stdint.h>

#define NTC_R25     100000.0f   /* NTC tại 25 °C */
#define NTC_BETA    3950.0f
#define R_FIXED     100000.0f   /* R40 */
#define GAIN        1.204f      /* 1 + R51/R53 + R51/R52 */
#define OFFSET_RAT  (15.0f / 115.0f)   /* R51/R52 */

/* Trả về NAN nếu đầu dò hở hoặc chập */
float ntc_temp_c(uint16_t adc)
{
    if (adc < 124 || adc > 3971) {      /* < ~0,1 V: hở · > ~3,2 V: chập */
        return NAN;
    }
    float x    = ((float)adc / 4095.0f + OFFSET_RAT) / GAIN;   /* = Vin / 3,3 */
    float rntc = R_FIXED * (1.0f / x - 1.0f);
    float invT = 1.0f / 298.15f + logf(rntc / NTC_R25) / NTC_BETA;
    return 1.0f / invT - 273.15f;
}
```

Nếu chỉ cần 0…60 °C, có thể dùng G ≈ 1,6 (R51 15K, R52 47K, R53 56K) để tăng độ phân giải.

## Motor và cảm biến Hall

- DRV8832 cấp từ P5V0, đặt điện áp motor ≈ 4 V, giới hạn dòng 0,5 A. D6/D7 nối tiếp IN1/IN2 cùng mục đích cách ly GPIO như D8/D17.
- Hall: kéo lên 10K về P3V3. Cảm biến hở cực thì cấp 5 V riêng, loại push-pull thì cấp 3,3 V.
- Tụ lọc 100 nF cho τ ≈ 1 ms. Giảm xuống 10 nF nếu cần đếm nhanh.

## Bảo vệ quá áp (TVS)

- **P5V0 — SMF5.0A:** VWM 5,0 V, VBR 6,4–7,0 V, kẹp 9,2 V @ 21,7 A. Hấp thụ năng lượng motor dội về. SMF6.0A kẹp cao hơn, sát mức 7 V tối đa của DRV8832.
- **P3V3:** không có TVS nào kẹp dưới 4,0 V (VDD tối đa của STM32). Đặt SMF5.0A trên rail này thì vô hại nhưng không bảo vệ được STM32 (có thể để DNP). Nếu muốn bảo vệ ESD thì dùng ESD5Z3.3T1G và đặt ở connector.
- Ký hiệu TVS một chiều trong schematic lại vẽ hai chiều → khi layout phải kiểm tra **cathode (vạch) về phía rail dương**.

## Việc còn mở

- Tụ C26/C27 22 µF/25 V 0805 → nâng lên 35–50 V, gói 1206.
- Connector Hall J13 chưa có chân cấp 5 V.
- Silkscreen chiều photodiode cạnh J7.
- RS485: đổi TVS SMF36CA sang SM712; điện trở đầu cuối 120 Ω nên có jumper.
- Tuỳ chọn: thêm PTC trước diode chống ngược.

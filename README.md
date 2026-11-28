# Blog "Embedded Notes" — Jekyll cho GitHub Pages

Giao diện blog 2 cột: menu trên cùng, danh sách bài có ảnh đại diện, thanh bên có danh mục, bài mới, lưu trữ theo tháng và ô tìm kiếm. Có sẵn: phân trang, tô màu code + nút "Sao chép", tìm kiếm không dấu, **chế độ tối**, **bình luận** (giscus hoặc Disqus), **loạt bài**, **thống kê lượt xem** (GoatCounter), RSS, sitemap, thẻ SEO, giao diện điện thoại.

GitHub tự build, **không cần cài gì trên máy**.

---

## 1. Đưa lên GitHub (khoảng 5 phút)

1. Đăng nhập GitHub → **New repository**.
2. Đặt tên repo là **`tenban.github.io`** (thay `tenban` bằng tên tài khoản của bạn), chọn **Public** → **Create repository**.
3. Trong repo vừa tạo, bấm **uploading an existing file**. Kéo **toàn bộ nội dung** thư mục này vào (cả các thư mục bắt đầu bằng dấu gạch dưới như `_posts`, `_layouts`…) → **Commit changes**.
   - Nếu trình duyệt không kéo được thư mục ẩn, dùng Git:
     ```
     git init
     git add .
     git commit -m "Khởi tạo blog"
     git branch -M main
     git remote add origin https://github.com/tenban/tenban.github.io.git
     git push -u origin main
     ```
4. Vào **Settings → Pages**. Ở mục **Build and deployment**, chọn **Source: Deploy from a branch**, **Branch: main**, thư mục **/(root)** → **Save**.
5. Đợi 1–2 phút (xem tiến độ ở tab **Actions**), rồi mở `https://tenban.github.io`.

## 2. Sửa thông tin blog

Mở file `_config.yml` trên GitHub (bấm biểu tượng bút chì) và sửa các dòng có chữ `<-- SỬA`:

- `title`, `tagline`, `description`, `author`
- `github_username`
- `url`: `https://tenban.github.io`
- `baseurl`: để `""` nếu repo tên `tenban.github.io`. Nếu repo tên khác (ví dụ `blog`), đặt `baseurl: "/blog"` và địa chỉ blog sẽ là `https://tenban.github.io/blog`.

Các chỗ khác:

| Muốn sửa | File |
|---|---|
| Menu trên cùng (có menu thả xuống qua `children:`) | `_data/navigation.yml` |
| Danh mục | `_data/categories.yml` + `danh-muc/*.md` |
| Trang giới thiệu | `gioi-thieu.md` |
| Logo, ảnh đại diện | `assets/img/logo.svg`, `assets/img/avatar.svg` (thay bằng file PNG/JPG thì sửa tên trong `_includes/header.html`, `_includes/sidebar.html`) |
| Màu chủ đạo | `assets/css/style.css`, biến `--accent` ở đầu file |

## 3. Viết bài mới

1. Copy `_drafts/mau-bai-viet.md` vào thư mục `_posts/`.
2. Đổi tên theo dạng **`NĂM-THÁNG-NGÀY-ten-khong-dau.md`**, ví dụ `2026-12-01-uart-dma-stm32.md`. Tên file sẽ thành đường dẫn bài.
3. Sửa phần đầu file (`title`, `categories`, `tags`, `description`) rồi viết nội dung bằng Markdown.
4. Commit. Khoảng 1 phút sau bài xuất hiện trên blog.

Lưu ý:

- Bài có ngày **trong tương lai** sẽ không hiện cho tới ngày đó.
- Dòng `<!--more-->` đánh dấu chỗ cắt đoạn trích ở trang chủ (nếu bài không có `description`).
- Ảnh trong bài: để vào `assets/img/bai-viet/` và chèn bằng
  `![Mô tả]({{ '/assets/img/bai-viet/ten-anh.jpg' | relative_url }})` để link luôn đúng dù đổi `baseurl`.
- Ảnh đại diện riêng cho bài: thêm `image: /assets/img/bai-viet/anh.jpg` vào phần đầu. Nếu không có, blog dùng ảnh mặc định của danh mục (`assets/img/thumb-<danh-muc>.svg`).
- Nên nén ảnh (dưới ~300 KB mỗi ảnh). Repo GitHub Pages nên giữ dưới 1 GB.

Viết bài ngay trên trình duyệt: trong repo bấm phím **`.`** để mở trình soạn thảo VS Code trên web, có xem trước Markdown.

## 4. Danh mục và loạt bài

Danh mục có sẵn (khoá dùng trong `categories:` của bài). Danh mục chia theo nhóm giống menu trên cùng; trang của nhóm (ví dụ `/danh-muc/mcu/`) gom bài của mọi mục con:

| Nhóm (menu) | Khoá | Tên hiển thị |
|---|---|---|
| MCU (`mcu`) | `stm32`, `nxp`, `esp32` | STM32, NXP, ESP32 |
| RTOS (`rtos`) | `zephyr`, `freertos` | Zephyr RTOS, FreeRTOS |
| Embedded (`embedded`) | `embedded-linux`, `embedded-android`, `yocto` | Embedded Linux, Embedded Android, Yocto |
| PCB (`pcb`) | `kicad`, `easyeda` | KiCad, EasyEDA |
| Project | `project` | Project |
| Game | `game` | Game |

Bài có thể gắn thẳng vào nhóm (ví dụ `pcb`) hoặc vào mục con (ví dụ `kicad`). Bài gắn `kicad` sẽ hiện ở cả trang KiCad lẫn trang PCB.

Một bài có thể thuộc nhiều danh mục, ví dụ `categories: [zephyr, stm32]`. Danh mục đầu tiên quyết định ảnh đại diện mặc định.

### Loạt bài (series)

Với các chủ đề dài (ví dụ "Học Zephyr RTOS từ đầu", "Yocto cho người mới"), thêm cùng một dòng vào phần đầu mỗi bài:

```yaml
series: "Học Zephyr RTOS từ đầu"
```

Blog sẽ tự:
- hiện khung **mục lục loạt bài** ở đầu mỗi bài (Phần 1/5, 2/5…, xếp theo ngày đăng);
- hiện nhãn "Loạt bài" trên thẻ bài ở trang chủ;
- liệt kê loạt bài ở thanh bên và trang **/loat-bai/**.

Tên loạt bài phải gõ **giống hệt nhau** ở mọi bài (kể cả dấu và chữ hoa).

### Thêm danh mục mới

1. Thêm vào `_data/categories.yml`, ví dụ một mục con mới của MCU:
   ```yaml
   rp2040:
     name: "RP2040"
     parent: mcu
     description: "Raspberry Pi RP2040 / RP2350: PIO, SDK, board."
   ```
   rồi thêm `rp2040` vào dòng `children:` của `mcu`. (Danh mục độc lập thì bỏ `parent:`.)
2. Copy `danh-muc/stm32.md` thành `danh-muc/rp2040.md`, sửa `title`, `category: rp2040`, `permalink: /danh-muc/rp2040/`.
3. Thêm vào menu `_data/navigation.yml`, dưới `children:` của MCU:
   ```yaml
       - title: "RP2040"
         url: /danh-muc/rp2040/
   ```
4. (Tuỳ chọn) ảnh đại diện mặc định: thêm `assets/img/thumb-rp2040.svg` và dòng `thumb: thumb-rp2040.svg` trong categories.yml.
5. Dùng trong bài: `categories: [rp2040]`.

### Khối code

Ghi tên ngôn ngữ sau ba dấu backtick để tô màu và hiện nhãn ở góc khối code: `c`, `cpp`, `shell`, `console`, `yaml`, `cmake`, `python`, `make`, `diff`, `json`. Với `dts`, `kconfig`, `bitbake`, nhãn vẫn hiện đúng; phần tô màu tuỳ bộ tô màu Rouge của GitHub Pages có hỗ trợ ngôn ngữ đó hay không.

## 5. Bật bình luận

Blog hỗ trợ hai dịch vụ, chọn bằng dòng `comments: provider:` trong `_config.yml`. Khi chưa điền đủ thông tin, phần bình luận tự ẩn (không báo lỗi). Khung bình luận chỉ được tải khi người đọc cuộn tới gần cuối bài, nên không làm chậm trang, và tự đổi màu theo chế độ sáng / tối.

| | giscus (mặc định) | Disqus |
|---|---|---|
| Giá | Miễn phí, không quảng cáo | Miễn phí nhưng có quảng cáo |
| Người đọc cần | Tài khoản GitHub | Google / Facebook / X / tài khoản Disqus, hoặc bình luận khách |
| Dữ liệu lưu ở | Tab Discussions của repo blog | Máy chủ Disqus |
| Số bình luận trên trang chủ | Không | Có |
| Hợp với | Người đọc là dân kỹ thuật | Người đọc phổ thông |

### Cách A — giscus

1. Repo blog phải **Public**. Vào **Settings → General → Features**, tích **Discussions**.
2. Cài app giscus: mở <https://github.com/apps/giscus> → **Install** → chọn **Only select repositories** → chọn repo blog.
3. Mở <https://giscus.app/vi>:
   - Mục **Repository** (kho lưu trữ): gõ `tenban/tenban.github.io`. Phải hiện thông báo repo đạt yêu cầu.
   - Mục **Page ↔ Discussions Mapping**: chọn dòng có chữ **pathname**.
   - Mục **Discussion Category**: chọn **Announcements** (chỉ chủ repo tạo được thảo luận mới, tránh spam).
4. Kéo xuống phần **Enable giscus**, trang hiện một đoạn `<script>`. Chép 3 giá trị `data-repo`, `data-repo-id`, `data-category-id` vào `_config.yml`:
   ```yaml
   comments:
     provider: "giscus"
     giscus:
       repo: "tenban/tenban.github.io"
       repo_id: "R_kgDOxxxxxxx"
       category: "Announcements"
       category_id: "DIC_kwDOxxxxxxxxxxxxx"
   ```
   **Không** cần dán đoạn `<script>` vào đâu cả, blog tự tạo.
5. Commit. Người đầu tiên bình luận ở một bài sẽ tự tạo thảo luận cho bài đó. Bạn nhận thông báo qua GitHub / email, và xoá hay ẩn bình luận ngay trong tab Discussions.

### Cách B — Disqus

1. Đăng ký tại <https://disqus.com>, chọn mục cài Disqus lên website của mình.
2. Đặt tên website và ghi lại **Shortname** (ví dụ `ghichepphancung`). Chọn gói miễn phí.
3. Khi được hỏi nền tảng, chọn cài thủ công (Universal Code). Không cần chép mã, blog đã có sẵn.
4. Trong phần cài đặt chung của site: đặt **Website URL** là địa chỉ blog, ngôn ngữ là Tiếng Việt.
5. (Tuỳ chọn) Trong cài đặt **Community**, mục **Comment Count Link**: đổi chữ thành `0 bình luận`, `1 bình luận`, `{num} bình luận`.
6. Sửa `_config.yml`:
   ```yaml
   comments:
     provider: "disqus"
     disqus:
       shortname: "ghichepphancung"
   ```

### Tuỳ chỉnh

- Tắt bình luận một bài: thêm `comments: false` vào phần đầu bài.
- Tắt toàn bộ: `provider: ""`.
- Đổi giao diện giscus: sửa `light_theme` / `dark_theme` (danh sách theme ở giscus.app, ví dụ `dark_dimmed`, `noborder_light`).
- Tắt nút cảm xúc của giscus: `reactions: false`.

## 6. Chế độ tối

Nút mặt trăng / mặt trời ở thanh menu chuyển giao diện sáng ↔ tối. Lần đầu vào blog, giao diện đi theo cài đặt sáng / tối của máy người đọc; khi họ bấm nút, lựa chọn được nhớ cho những lần sau. Màu của chế độ tối nằm trong khối `[data-theme="dark"]` ở đầu `assets/css/style.css`.

## 7. Tên miền riêng (tuỳ chọn)

1. Settings → Pages → **Custom domain**: nhập `blog.tenmien.vn` → Save (GitHub tự tạo file `CNAME`).
2. Ở nhà cung cấp tên miền, tạo bản ghi **CNAME** `blog` → `tenban.github.io`.
3. Đợi DNS cập nhật, tích **Enforce HTTPS**.
4. Sửa `url` trong `_config.yml` thành `https://blog.tenmien.vn`.

## 8. Chạy thử trên máy (không bắt buộc)

Cần Ruby. Trong thư mục blog:

```
bundle install
bundle exec jekyll serve --drafts
```

Mở <http://localhost:4000>. Cờ `--drafts` hiện cả bài trong `_drafts/`.

## 9. Thống kê lượt truy cập

Tab **Insights → Traffic** của repo chỉ đếm lượt xem repo, không đếm lượt vào blog. Blog gắn sẵn hai dịch vụ miễn phí, bật bằng cách điền vào mục `analytics:` trong `_config.yml`. Cả hai không dùng cookie nên không cần hiện thông báo xin phép cookie.

| | GoatCounter (khuyên dùng) | Cloudflare Web Analytics |
|---|---|---|
| Trang thống kê | Lượt xem theo ngày, bài phổ biến, nguồn truy cập, quốc gia, trình duyệt, kích thước màn hình | Lượt xem, nguồn truy cập, quốc gia, thiết bị, **tốc độ tải trang** |
| Hiện "N lượt xem" trên blog | Có (trên mỗi bài, thẻ bài, tổng ở chân trang) | Không |
| Cần đổi DNS | Không | Không |

Có thể bật cả hai cùng lúc.

### GoatCounter

1. Đăng ký tại <https://www.goatcounter.com/signup>. Ở ô **Code**, đặt mã site, ví dụ `embeddednotes`. Trang thống kê của bạn sẽ là `https://embeddednotes.goatcounter.com`.
2. Vào **Settings** của site, tích **Allow adding visitor counts on your website** → Save. Thiếu bước này thì số lượt xem trên blog không hiện (thống kê vẫn được ghi).
3. Sửa `_config.yml`:
   ```yaml
   analytics:
     goatcounter: "embeddednotes"
     show_views: true
   ```
4. Commit. Mở blog vài lần, rồi xem số liệu ở trang GoatCounter.

Ghi chú:
- Số lượt xem trên blog lấy trực tiếp từ GoatCounter, cập nhật gần như ngay. Bài chưa có ai xem hiện **0 lượt xem**.
- Khi chạy thử trên máy (`jekyll serve`), blog không gửi lượt xem để khỏi đếm nhầm lượt của chính bạn.
- Người đọc dùng trình chặn quảng cáo có thể không được đếm; con số thực tế thường cao hơn một chút.
- Không muốn công khai số lượt xem: đặt `show_views: false`. Thống kê vẫn ghi bình thường, chỉ bạn xem được.
- GoatCounter miễn phí cho blog cá nhân với lượng truy cập hợp lý.

### Cloudflare Web Analytics (tuỳ chọn)

1. Tạo tài khoản miễn phí tại <https://dash.cloudflare.com>.
2. Vào **Web Analytics** → **Add a site** → nhập tên miền blog (ví dụ `thanhduongvs.github.io` hoặc tên miền riêng).
3. Cloudflare hiện một đoạn mã có `"token": "..."`. Chép chuỗi token đó vào:
   ```yaml
   analytics:
     cloudflare_token: "chuỗi-token"
   ```

## Cấu trúc thư mục

```
_config.yml          cấu hình chính
_data/               menu, danh mục
_drafts/             bài nháp (không hiện lên blog)
_includes/           các phần dùng chung: menu, header, thẻ bài, sidebar, footer, bình luận, thống kê
_layouts/            khung trang: default, post, page, category
_posts/              BÀI VIẾT
assets/css/style.css giao diện
assets/js/main.js    sáng/tối, bình luận, menu điện thoại, nút sao chép code, tìm kiếm
assets/img/          logo, ảnh đại diện danh mục
danh-muc/            trang từng danh mục
index.html           trang chủ (có phân trang)
luu-tru.html         lưu trữ theo tháng
loat-bai.html        danh sách loạt bài
tim-kiem.html        trang tìm kiếm
search.json          chỉ mục tìm kiếm (tự tạo khi build)
```

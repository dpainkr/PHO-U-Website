# PHO U SEONGSU — website

Trang giới thiệu nhà hàng PHO U (Seongsu, Seoul). Đây là bản mobile: một trang cuộn dọc liên tục gồm 12 phần (đúng 12 trang Canva).

## Chạy thử trên máy

```bash
npm install
npm run dev      # mở http://localhost:4321
npm run build    # tạo bản hoàn chỉnh trong thư mục dist/
```

## Sửa nội dung

| Muốn đổi | Sửa file |
|---|---|
| Chữ trang chủ | `src/data/content.ko.json` (tiếng Hàn), `src/data/content.json` (tiếng Anh), `src/data/content.vi.json` (tiếng Việt) |
| Link Instagram, Naver Map | `src/data/site.json` |
| Ảnh | Thay file cùng tên trong `src/assets/landing/` (ảnh được tự động nén và tạo nhiều kích thước) |
| Font, màu, khoảng trắng giữa các trang | Biến ở đầu `src/styles/global.css` |
| Hiệu ứng chuyển động | `src/scripts/motion.ts` |

## Font

### Chữ dạng ảnh (giống 100% thiết kế)
Chữ viết tay (font Holiday) và dòng "FOUNDER & COOK" (TT Firs Neue) được xuất từ Canva thành ảnh, nằm trong `public/type/`:

| File | Chữ |
|---|---|
| `date.webp`, `with.webp` | date, with (trang 1) |
| `welcome.webp` | Welcome |
| `more-less.webp` | a little more, a little less |
| `more.webp` | a little more |
| `one.webp`, `two.webp`, `three.webp` | one, two, three |
| `thanks.webp` | Thank u for coming |
| `founder.webp` | FOUNDER & COOK |

Ảnh là chữ trắng trên nền trong suốt, được dùng làm mặt nạ (CSS mask), nên màu chữ vẫn đổi được bằng CSS. Chữ gốc vẫn được ghi trong `aria-label` để Google và trình đọc màn hình đọc được.

Muốn đổi các chữ này:
1. Trong Canva, gõ chữ màu trắng trên nền đen, cỡ chữ 200.
2. Xuất PNG.
3. Cắt sát chữ và lưu đè vào `public/type/`.
4. Cập nhật kích thước trong bảng `SIZES` của `src/components/Glyph.astro`, tính theo công thức: chiều rộng (px) ÷ cỡ chữ lúc xuất (px).

### Font chữ thường
Các font này trả phí, nên trang đang dùng font miễn phí thay thế (`src/styles/fonts.css`):

| Trong thiết kế | Đang dùng |
|---|---|
| Times New Roman | font của máy, hoặc Tinos |
| Helvetica Now | Helvetica Neue, hoặc Inter Tight |
| TT Interphases | Inter |

Muốn dùng font gốc thì mua license web (webfont), thêm file font vào dự án rồi đổi các biến `--f-*` trong `src/styles/global.css`.

## Bố cục chữ (giống Canva 100%)

- Mỗi trang là bản thu nhỏ đúng tỉ lệ của trang Canva (794 × 1123). Vị trí từng khối nằm trong `src/views/Home.astro`, tính bằng toạ độ Canva. Bản Hàn có vị trí riêng theo thiết kế "Web 한국어" (các khối `K ? ... : ...`).
- Trong `src/data/content.json`, **mỗi dòng trong mảng = đúng một dòng trên thiết kế**. Web không tự xuống dòng.
  - Muốn xuống dòng ở chỗ khác: tách dòng trong mảng.
  - Muốn có dòng trống: dùng `""`.
- Khi sửa nội dung, giữ độ dài dòng gần với bản gốc để chữ không tràn ra ngoài khung thiết kế.
- Trên điện thoại (màn hình hẹp hơn 520px), chữ nhỏ được phóng to để dễ đọc. Chỗ xuống dòng vẫn giữ nguyên.
  - Thuộc tính `z` của `<T>` là hệ số phóng to.
  - Thuộc tính `m` là vị trí riêng cho điện thoại.
  - Ở trang Founder trên điện thoại, ảnh giọt nước được dời lên trên để khối chữ có chỗ to gấp 1,8 lần.

## Menu (nút burger góc trái)

- Danh sách mục menu nằm ở `src/data/site.json`, trong mục `"menu"`.
- Mục nào chưa có trang thì để `"href": ""`. Khi bấm vào, menu hiện chữ "Coming soon".
- Khi đã có trang, điền đường dẫn vào `href`, không có dấu `/` ở đầu, ví dụ `"menu/"`. Web tự nối với địa chỉ gốc (cả trên trang demo).
- Ảnh nền của menu là `src/assets/landing/sea.jpg`, cũng là ảnh biển ở trang 2.
- Menu mở thành một ngăn rộng 2/3 màn hình. Chạm vào phần tối còn lại để đóng.
- Mục lớn "PHO U 2 — Coming soon" nằm ở `"menuFeature"` trong `src/data/site.json`.

## Trang MENU (món nổi bật)

Trang `/menu/` (file `src/views/MenuPage.astro`): cuộn dọc, mỗi màn hình một món.

- **Nội dung**: tất cả nằm trong `src/data/menu.json`. Mỗi món có:
  - `name` (tên chính), `ko` (tên tiếng Hàn), `vi` (tên tiếng Việt hoặc mô tả ngắn);
  - `price` (giá, chỉ ghi số, ví dụ `14900`);
  - `note` (nhãn nhỏ trên giá, như "Best", "Our pick"; để `""` nếu không có);
  - `inside` (danh sách thành phần, mỗi dòng một ý);
  - `taste` (thang vị): mỗi dòng `["Tên", số từ 1 đến 5]`, 1 = a little less, 5 = a little more.
  - `text_ko`: chữ tiếng Hàn của món (`note`, `inside`, tên các vị trong `taste`). Trên bản Hàn, tên tiếng Hàn là tiêu đề lớn.
  - Chữ chung của trang (tiêu đề, nút…) nằm trong `"text"` → `"ko"` / `"en"`.
- **Ảnh món**: đặt file `.jpg` vào `src/assets/menu/`, rồi ghi tên file (không có đuôi) vào `"photo"`. `"focus"` là điểm giữa khi cắt ảnh thành hình tròn: `"50% 50%"` là chính giữa, số thứ hai lớn hơn thì lấy phần thấp hơn của ảnh.
- **Đổi thứ tự món**: đổi thứ tự trong `"dishes"`. Số thứ tự viết tay (one … seven) tự đi theo. Tối đa 7 món: muốn thêm "eight" thì phải xuất thêm chữ từ Canva.
- **Nút "See the full menu"**: mở menu điện tử, đường dẫn ở `src/data/site.json` → `"eMenu"`.
- Cách lướt: mỗi lần vuốt (hoặc lăn chuột, phím ↓) là sang món kế tiếp; vuốt liên tục thì chạy một mạch qua nhiều món. Tốc độ trượt chỉnh ở `duration` trong `src/scripts/dishes.ts` (hiện 0.62 giây). Mũi tên góc phải nhảy thẳng xuống màn cuối (menu đầy đủ).
- Chữ viết tay (one … seven, "a taste of", "and", "a little less/more") là ảnh xuất từ Canva, nằm ở `public/type/`.

## Trang CONTACT (ghé quán)

- **Số điện thoại, địa chỉ, giờ mở cửa, link bản đồ**: sửa trong `src/data/site.json`
  (`phone`, `address`, `hours`, `maps`, `geo`). Cả web (kể cả thông tin cho Google/Naver) tự cập nhật.
- **Chữ trên trang** (tiêu đề, "Exit 4", đậu xe, xếp hàng…): `src/data/contact.json`, chia hai phần `"ko"` và `"en"`.
- **Ảnh nền**: `src/assets/contact/visit.jpg` (phần trên) và `studio.jpg` (phần dưới) — thay ảnh, giữ tên file.
- **Bản đồ**: đường phố thật lấy từ OpenStreetMap (qua Overture Maps), vẽ lại theo màu web, không cần API key.
  Bấm vào bản đồ mở trang quán trên Naver Map. Chỉ cần tạo lại khi quán chuyển địa điểm:
  1. Sửa `geo` trong `site.json` (toạ độ ga tàu gần nhất: `ST_LAT`/`ST_LNG` đầu file `tools/build-map.py`).
  2. `pip install pyarrow shapely` rồi chạy `python3 tools/build-map.py tải` và `python3 tools/build-map.py`.
  3. File mới: `src/data/map.json`.
- Nút "Open now" tự tính theo giờ Seoul từ `hours` (mở cửa / qua giờ gọi món cuối / đóng cửa).
- Chữ viết tay "come by", "pet friendly", "waiting", "see you soon" là ảnh trong `public/type/` (xuất từ Canva).

## Trang ABOUT US — "PHO U Journal · Issue 01"

Trang dàn như một tạp chí: trang giấy (nền kem) xen kẽ trang tối (ảnh).
01 Bìa · 02 Mục lục · 03 From Clay to Table · 04 Hands · 05 Time · 06 Fire · 07 Chiếc bát · 08 Portraits · 09 Objects · 10–15 từng đồ dùng · 16 Playlist.


- **Chữ trên trang**: `src/data/about.json`, chia ba phần `"ko"`, `"en"`, `"vi"`.
  Đoạn "From Clay to Table / 흙에서 식탁까지 / Từ đất đến bàn ăn" đã có đủ 3 thứ tiếng; phần còn lại của ko và vi đang tạm dùng chữ tiếng Anh.
  Tên xưởng gốm (Ceramic studio TERRE), tên món ăn dưới mỗi đồ dùng (`"for"`), chú thích ảnh (`"figs"`) cũng sửa ở đây.
- **Tên người mẫu**: `about.json` → `"portraits"` → `"credits"` → dòng `"Model"` (để trống thì không hiện).
- **Ảnh**: `src/assets/about/`. Tên file dùng cho từng trang ghi ở `about.json` → `"photos"` (đổi ảnh: thả file `.jpg` mới, sửa tên ở đó).
  Mỗi đồ dùng (`"chosen"`) là một danh sách ảnh: ảnh đầu là ảnh lớn, các ảnh sau xếp thành lưới (thêm/bớt ảnh chỉ cần sửa danh sách).
- **Playlist Spotify** (`about.json` → `"playlist"`):
  - `"lists"`: kệ đĩa (Side B). Mỗi dòng là một playlist/album: `name` (tên, năm trong tên hiện to trên bìa đĩa), `kind` (Playlist / Album), `url` (link Spotify). Đĩa đầu tiên mở sẵn; bấm đĩa khác thì trình phát và nút "Open in Spotify" đổi theo.
  - `"tracks"`: link các bài nghe thử (Side A), mỗi bài một trình phát nhỏ của Spotify.
- **Chiếc bát bằng ảnh thật** (tách tầng khi cuộn): `src/components/BowlPhoto.astro`, ảnh đã tách nền ở `src/assets/about/tiers/` (PNG nền trong suốt): `shut-*.png` là bát đóng kín và 3 tầng tách từ chính ảnh đó (dùng để mở / ghép bát), `sauce.png`, `herbs.png`, `pho.png` là 3 tầng có đồ ăn (dùng để giới thiệu từng tầng). Hiệu ứng: `src/scripts/about.ts`. Giao diện: `src/styles/about.css`.
- Dòng đầu trang kiểu tạp chí ("PHO U Journal … № 01 — 04"): `src/components/Folio.astro`.
- Chữ viết tay "a little more of", "one was made,", "the rest were", "now playing" là ảnh trong `public/type/` (xuất từ Canva).

## Ba ngôn ngữ (tiếng Hàn chính, tiếng Anh, tiếng Việt)

| Địa chỉ | Trang |
|---|---|
| `/`, `/menu/`, `/about/`, `/contact/` | tiếng Hàn (bản chính) |
| `/en/`, `/en/menu/`, `/en/about/`, `/en/contact/` | tiếng Anh |
| `/vi/`, `/vi/menu/`, `/vi/about/`, `/vi/contact/` | tiếng Việt |

- **Nút chọn ngôn ngữ** (góc trên bên phải, `src/components/LangSwitch.astro`): mở đúng trang đang xem ở ngôn ngữ kia.
  Lựa chọn được nhớ trên máy khách: lần sau vào từ link ngoài sẽ tự mở bản đã chọn. Web **không** tự đổi theo ngôn ngữ của điện thoại.
- Google và Naver được báo các bản tương ứng (thẻ `hreflang`, `src/components/Alt.astro`).
- **Chữ**: mỗi file dữ liệu có phần `ko`, `en` và `vi` (món ăn: `text_ko`, `text_vi`) (xem các mục trên). Tên menu trong ngăn kéo: `src/data/site.json` → `menu[].label`.
- **Thiết kế bản Hàn**: theo Canva "Web 한국어". Tiêu đề lớn tiếng Anh và chữ viết tay giữ nguyên như thiết kế.
  Trang MENU và CONTACT chưa có thiết kế tiếng Hàn: chữ tiếng Hàn ở đó là bản nháp, cần chủ quán duyệt.
- **Font tiếng Hàn** (miễn phí, thay font trong Canva): Gowun Batang (chữ chính, nghiêng đậm), Song Myung (tiêu đề trang 7), Noto Sans KR (nhãn).
- **Thiết kế bản Việt**: theo Canva "Web tiếng việt". Trang MENU và CONTACT tiếng Việt là bản nháp, cần chủ quán duyệt.
- **Font tiếng Việt** (miễn phí, thay font trong Canva): Inter Tight (chữ chính), Literata (tiêu đề),
  Roboto Serif hẹp (câu trích dẫn; font gốc rất hẹp nên khối chữ được co ngang bằng `sx` trong `T.astro`).
- **Thêm ngôn ngữ mới** (ví dụ tiếng Nhật `ja`):
  1. Thêm `"ja"` vào `LANGS`, `NAMES`, `LOCALE` trong `src/lib/i18n.ts`.
  2. Thêm phần `ja` vào `menu.json` (`text`), `contact.json` và các `label` trong `site.json`; tạo `src/data/content.ja.json`.
  3. Tạo thư mục `src/pages/ja/`, chép 3 file từ `src/pages/en/` và đổi `lang="en"` thành `lang="ja"`.

## Trang demo (GitHub Pages, miễn phí)

- Địa chỉ: https://dpainkr.github.io/PHO-U-Website/
- Mỗi lần có code mới trên nhánh `main`, GitHub tự build và cập nhật trang demo sau khoảng 1–2 phút.
  - Quy trình này nằm trong `.github/workflows/deploy.yml`.
  - Có thể xem tiến độ ở tab **Actions** của repo.

## Bản máy tính (trang chủ)

- Màn hình rộng từ 1024px **và nằm ngang** (tỉ lệ từ 4:3 trở lên): mỗi phần của trang chủ hiện một slide 1920 × 1080 theo thiết kế Canva desktop ("English"). Các màn còn lại dùng bản mobile.
- Điện thoại gập khi mở ra (màn gần vuông) và máy tính bảng: vẫn là bản mobile nhưng cột nội dung to hơn (khoảng 80% chiều cao màn hình, từ 520px đến tối đa 640px), áp dụng cho mọi trang. Chỉnh ở đầu `src/styles/global.css`.
- Mã nằm trong `src/components/Desk.astro`: mỗi slide là một khối `n === số trang`, toạ độ lấy từ Canva desktop.
- Chữ dùng chung với bản mobile (`src/data/content*.json`), nên sửa chữ một lần là cả hai bản cùng đổi.
  - Đoạn dài tự xuống dòng theo bề rộng khung (prop `wrap`); dòng kết thúc bằng dấu chấm / hỏi vẫn xuống dòng riêng.
- Thiết kế desktop cũ còn thiếu trang 5 "From Clay to Table" và một số câu; các phần này được dựng theo cùng phong cách (có ghi chú trong `Desk.astro`).
- Ảnh riêng cho máy tính: `src/assets/landing/desk-bg.jpg` (nền), `desk-pho.jpg` (ảnh phở dọc, trang 4).

## Thẻ nội dung (trang 2–12)

- Trang 1 cao toàn màn hình. Từ trang 2 trở đi, mỗi trang là một "thẻ" chỉ giữ vùng có nội dung.
  - Vùng nội dung được ghi bằng `--ct` (mép trên nội dung) và `--ch` (chiều cao nội dung) trên thẻ `<section>` trong `src/pages/index.astro`, tính theo đơn vị Canva (trang rộng 794).
  - `--mct` và `--mch` là giá trị riêng cho điện thoại, khi bố cục điện thoại khác (trang Founder).
- Khi đổi vị trí ảnh hoặc chữ ra ngoài vùng cũ, cần nới `--ct` / `--ch` cho vừa.
- Quanh nội dung mỗi thẻ có một dải nền, cạnh thẻ gọn (không tan mờ). Hai giá trị này chỉnh trong `src/styles/global.css`:
  - `--pad`: độ cao dải nền mờ phía trên và dưới nội dung.
  - `--gap`: khe hở nhỏ giữa các thẻ (thẻ có cạnh gọn, không tan mờ).

## Đưa lên tên miền riêng (deploy)

Web chạy miễn phí trên GitHub Pages và tự cập nhật mỗi khi có code mới trên nhánh `main`.

1. **Mua tên miền** (vd. ở Gabia cho `.kr`, Cloudflare cho `.com`) bằng tài khoản của chủ quán.
2. **Báo GitHub dùng tên miền:** GitHub → Settings → Secrets and variables → Actions → tab **Variables** → tạo biến `CUSTOM_DOMAIN`, giá trị là tên miền (vd. `phou.kr`). Chạy lại bước deploy (tab Actions → "Deploy demo" → Run workflow).
3. **Trỏ tên miền về GitHub** (trong trang quản lý DNS của nơi mua tên miền):
   - 4 bản ghi `A` cho tên miền gốc: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 bản ghi `CNAME` cho `www` → `dpainkr.github.io`
4. **Bật HTTPS:** GitHub → Settings → Pages → đợi tên miền được kiểm tra xong → tích "Enforce HTTPS".
5. **Báo cho Naver / Google:** đăng ký web ở Naver Search Advisor và Google Search Console, dán mã xác minh vào `src/data/site.json` → `"verify"`, rồi gửi sitemap: `https://<tên miền>/sitemap.xml`.

Những thứ đã có sẵn:
- `sitemap.xml`, `robots.txt`: tự tạo khi build (`src/pages/sitemap.xml.ts`, `src/pages/robots.txt.ts`).
- Ảnh chia sẻ khi gửi link (KakaoTalk, Instagram…): `public/og/` (1200 × 630). Gắn vào trang qua `src/components/Meta.astro`.
- Icon: `public/favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-*.png`, `manifest.webmanifest`.
- Trang 404: `src/pages/404.astro`.

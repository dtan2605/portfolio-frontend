# Quan sát traffic portfolio (`/traffic`)

Trang riêng tư trả lời câu hỏi: **“Ngoài mình ra, đã có ai ghé portfolio chưa?”** — kèm số người, lượt xem, dự án được mở, liên kết được bấm, nguồn truy cập, khu vực, thiết bị, trình duyệt và nhật ký gần đây.

- Địa chỉ: `https://<domain-portfolio>/traffic` (local: `http://127.0.0.1:3000/traffic`).
- Trang có `noindex`, không được `robots.txt` cho thu thập, và **không gắn tracker** (không tự tính mình).
- Không cần tài khoản: chỉ cần nhập đúng **mật khẩu dùng chung** trong `TRAFFIC_ADMIN_KEY`.

## 1. Bật nhanh trên máy (local)

1. Trong `web/.env` đã có sẵn `TRAFFIC_ADMIN_KEY` (file được gitignore; xem giá trị bằng cách mở `web/.env`).
2. Chạy `npm run dev` (hoặc `npx next dev -p 3000` nếu API `:4100` đang chạy sẵn).
3. Mở `http://127.0.0.1:3000/traffic`, nhập giá trị `TRAFFIC_ADMIN_KEY`, bấm **Mở bảng điều khiển**.

Local mặc định ghi vào `web/server/data/traffic/` (đã gitignore). Lượt ghé trên `localhost`/`127.0.0.1` **không được tính** (trừ khi đặt `TRAFFIC_COUNT_LOCAL=true` để thử nghiệm). Muốn tự thử số liệu trên máy: đặt `TRAFFIC_COUNT_LOCAL=true` trong `.env` rồi khởi động lại, sau đó mở portfolio trong cửa sổ ẩn danh (không đăng nhập `/traffic`) hoặc dùng trình duyệt khác.

## 2. Bật trên bản live (Vercel)

Cần **cùng một giá trị** `TRAFFIC_ADMIN_KEY` ở local (`web/.env`) và trên Vercel (Project → Settings → Environment Variables). Không đưa khóa lên chat, ảnh chụp hay commit.

Chọn một trong hai cách lưu trữ:

### Cách A — Upstash Redis / Vercel KV (khuyến nghị, luôn ghi kể cả khi tắt máy)

1. Vercel → project → **Storage / Marketplace** → **Upstash for Redis** (gói miễn phí) → Connect vào project.
2. Vercel tự thêm một trong hai cặp biến:
   - `KV_REST_API_URL` + `KV_REST_API_TOKEN`
   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
3. Thêm `TRAFFIC_ADMIN_KEY=<trùng với web/.env>` vào Environment Variables.
4. Redeploy. Không cần sửa code hay chạy API local cho việc lưu traffic.

### Cách B — API local qua Cloudflare Tunnel (không cần thêm dịch vụ)

Dùng khi chưa muốn nối Upstash. Lượt ghé được ghi vào `web/server/data/traffic/events.jsonl` trên máy bạn, nên **chỉ nhận được khi máy bật và API + tunnel đang chạy**. Dashboard sẽ có dải nhắc màu cam cho biết đang ở chế độ này.

1. Trên Vercel đặt:
   - `TRAFFIC_ADMIN_KEY=<trùng với web/.env>`
   - `API_ORIGIN=https://api.minhthu18.id.vn` (hostname Cloudflare Tunnel của API — nếu đã có sẵn thì giữ nguyên)
2. Khởi động lại API local để nạp các route nội bộ `/api/traffic/store/*`:
   ```powershell
   npm run dev:api
   ```
   (nếu API cũ đang chạy, tắt tiến trình cũ rồi chạy lại — đây là tiến trình độc lập với dashboard).
3. Redeploy Vercel nếu vừa thêm biến môi trường.

Khi chưa cấu hình cả A lẫn B trên Vercel, `/traffic` báo **Chưa có nơi lưu lượt ghé** kèm hướng dẫn. Đây cũng là lý do nên chọn A trước khi gửi link portfolio cho người khác.

> Các endpoint nội bộ `/api/traffic/store/*` của Express yêu cầu header `x-traffic-token` = HMAC-SHA256 của `TRAFFIC_ADMIN_KEY` (không phải mật khẩu). Không có khóa thì các endpoint này trả 401 và vô dụng; chúng không thay thế lớp đăng nhập của dashboard.

## 3. Không tự tính mình (loại trừ chủ)

Áp dụng nhiều lớp, độc lập nhau:

| Lớp | Cách hoạt động |
|---|---|
| Localhost | Mọi request có `Host` là `localhost`, `127.0.0.1`, `::1`, `*.local` bị bỏ qua (trừ khi `TRAFFIC_COUNT_LOCAL=true`). |
| Cookie chủ `pf_towner` | **Tự động**: ngay khi đăng nhập `/traffic` thành công, trình duyệt đó nhận cookie HttpOnly ký HMAC (hạn 1 năm). Mọi beacon từ trình duyệt này bị server bỏ qua (`reason: "owner"`), kể cả trình duyệt đó mở tab portfolio riêng. Đăng xuất không xóa cookie chủ. |
| Loại trừ thiết bị | Nút **Loại trừ thiết bị này** thêm `pf_vid` hiện tại vào danh sách; mọi sự kiện cũ và sau đó của thiết bị bị ẩn khỏi mọi số liệu (kể cả dữ liệu đã ghi trước khi đăng nhập). Có thể bỏ loại trừ. |
| Loại trừ mạng (IP) | Nút **Loại trừ mạng này** thêm bản băm IP hiện tại; dùng khi bạn mở portfolio bằng trình duyệt khác trên cùng Wi-Fi. Có thể bỏ loại trừ. |
| Bot / tự động | User-Agent bot/crawler/headless bị bỏ qua tại server. Trình duyệt có `navigator.webdriver`, Do Not Track hoặc Global Privacy Control không gửi beacon. |

Muốn hủy trạng thái “chủ” của một trình duyệt: xóa cookie trang web (hoặc cookie `pf_towner`). Nếu trước khi đăng nhập bạn đã lỡ tạo lượt ghé, dùng **Loại trừ thiết bị này** (và **Loại trừ mạng này** nếu còn thiếu) để ẩn chúng.

## 4. Dữ liệu được ghi gì

Mỗi sự kiện (`page_view`, `project_open`, `outbound_click`, `contact_submit`) gồm:

- `vid` (mã trình duyệt ẩn danh sinh ngẫu nhiên, lưu cookie `pf_vid`), `sid` (mã phiên theo tab, `sessionStorage`).
- Thời gian, đường dẫn trang, slug dự án, loại liên kết (`live`/`repo`/`other`), tên miền đích, nguồn giới thiệu (referrer) đã chuẩn hóa.
- Thiết bị / trình duyệt / hệ điều hành suy ra từ User-Agent.
- Quốc gia / thành phố từ header geo của Vercel (`x-vercel-ip-country`, `x-vercel-ip-city`, …) nếu có.
- `ip`: **bản băm một chiều có muối HMAC** (muối lấy từ `TRAFFIC_IP_SALT` nếu đặt, nếu không dùng `TRAFFIC_ADMIN_KEY`). IP gốc không bao giờ được lưu hay trả ra API.

Không lưu nội dung biểu mẫu liên hệ ở đây (chỉ ghi nhận trạng thái đã gửi thành công). Không dùng cookie bên thứ ba, không có script analytics ngoài.

## 5. Cách tính số liệu

- Múi giờ **Asia/Ho_Chi_Minh (UTC+7)**, không có DST. “Hôm nay” bắt đầu từ 00:00 giờ Việt Nam.
- **Người ghé**: số `vid` khác nhau; **Lượt xem**: số `page_view`; **Phiên**: số `sid` khác nhau trong khoảng đang chọn.
- Thẻ khoảng thời gian: **Hôm nay / 7 ngày / 30 ngày / Tất cả** (luôn hiển thị cố định để so sánh nhanh).
- **Đang trực tuyến**: số `vid` khác nhau có hoạt động trong 5 phút gần nhất. Dashboard tự làm mới mỗi 20 giây khi tab đang mở.
- Biểu đồ: “Hôm nay” = 24 cột theo giờ; các khoảng còn lại = cột theo ngày (tất cả tối đa 120 ngày gần nhất). Có nút mở bảng số liệu cho trình đọc màn hình / copy.
- Giữ tối đa **10.000 sự kiện gần nhất** (với Redis dùng `LPUSH` + `LTRIM`; file local đọc 10.000 dòng cuối). Loại trừ được ưu tiên hơn giới hạn: thiết bị/mạng bị loại trừ bị ẩn khỏi mọi phép tính, kể cả dữ liệu cũ.

## 6. Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `TRAFFIC_ADMIN_KEY` | Có | Mật khẩu mở `/traffic`; cũng là khóa ký cookie phiên/chủ và dẫn xuất token kho nội bộ. Phải giống nhau ở local và Vercel. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Không | Cặp Upstash/Vercel KV (ưu tiên trước cặp dưới). |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Không | Cặp Upstash tương đương. |
| `API_ORIGIN` | Không | Gốc API local cho rewrite và cho chế độ lưu dự phòng qua Express khi chạy trên Vercel. |
| `TRAFFIC_STORE` | Không | Ép kiểu kho: `redis`, `api`, `file`, `none`. |
| `TRAFFIC_IP_SALT` | Không | Muối phụ cho băm IP (đổi muối sẽ làm các IP băm cũ không còn khớp danh sách loại trừ IP). |
| `TRAFFIC_ALLOWED_ORIGINS` | Không | Danh sách origin phụ được phép gửi beacon, cách nhau dấu phẩy. |
| `TRAFFIC_COUNT_LOCAL` | Không | `true` để tính cả lượt ghé trên localhost (mặc định bật không tính). Dùng khi thử nghiệm, không bật trên production. |

Thứ tự chọn kho: biến `TRAFFIC_STORE` (nếu có) → Redis/KV (nếu có URL + token) → API qua `API_ORIGIN` (khi `VERCEL` được đặt) → tệp local (khi chạy local) → không có kho.

## 7. Bảo vệ & giới hạn

- Đăng nhập sai bị giới hạn 10 lần / 10 phút / IP; beacon giới hạn 120 sự kiện / phút / IP (bộ đếm trong bộ nhớ mỗi tiến trình).
- Đăng nhập đặt cookie HttpOnly `pf_tsess` (30 ngày) và `pf_towner` (1 năm); `Secure` bật khi request là HTTPS. Cookie `pf_vid` là cookie đọc được bởi JS (cần cho tracker), không chứa thông tin cá nhân.
- Beacon chỉ nhận `POST` JSON từ cùng origin (hoặc origin trong `TRAFFIC_ALLOWED_ORIGINS`); `page_view` chỉ nhận đường dẫn nội bộ dạng `/...`; `project_open` bắt buộc có slug.
- Lưu ý: đăng xuất chỉ xóa phiên dashboard trên trình duyệt đó; cookie chủ vẫn còn để tiếp tục không tự tính mình.
- Nếu đổi `TRAFFIC_ADMIN_KEY`, mọi phiên đăng nhập cũ và cookie chủ cũ mất hiệu lực (phải đăng nhập lại) và các IP đã băm theo khóa cũ không còn khớp danh sách loại trừ IP.

## 8. Kiểm tra nhanh sau khi triển khai

1. Mở `/traffic` ở cửa sổ ẩn danh → phải thấy màn hình đăng nhập; nhập sai → báo lỗi; nhập đúng → thấy dashboard.
2. Mở portfolio trong cửa sổ ẩn danh khác (không đăng nhập), xem vài trang, mở một dự án, bấm link dự án; quay lại dashboard (bấm “Cập nhật” bằng cách chuyển tab hoặc đợi 20 giây) → số người/lượt xem/dự án tăng.
3. Trên trình duyệt vừa đăng nhập `/traffic`, mở lại portfolio → số liệu không tăng.
4. Bấm **Loại trừ thiết bị này** → số liệu của chính bạn biến mất; **Bỏ loại trừ** → quay lại.

Xem thêm `README.md` (chạy local) và `../docs/deployment-vercel.md` (bản đồ triển khai).

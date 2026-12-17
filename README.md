# Dev Portfolio — web

Next.js 16 (App Router) + Express 5. Hai tiến trình: giao diện `:3000`, API `:4100` (Next rewrite `/api/*` → API).

## Chạy

```powershell
npm install
npm run dev        # phát triển, chạy cả API và web
npm run build      # dựng bản production
npm start          # chạy cả API và web ở bản production
```

Hoặc chạy riêng: `npm run dev:api` và `npx next dev -p 3000`.

Kiểm tra và chụp ảnh (cần Chrome cài sẵn; Playwright dùng `channel: "chrome"`):

```powershell
npm run typecheck
node scripts/qa.mjs        # 35 kiểm tra; khởi động lại API trước mỗi lượt vì giới hạn gửi thư nằm trong bộ nhớ
node scripts/capture.mjs   # ghi ảnh vào assets/img
npm run thumbs             # chụp lại thumbnail dự án từ các deployment Vercel
```

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `app/[locale]/` | Hai trang: trang chủ và danh mục dự án; `vi` mặc định |
| `app/traffic/` | Bảng điều khiển traffic riêng tư `/traffic` (không index, tự phong cách editorial) |
| `app/api/traffic/` | Route handlers: đăng nhập, ghi beacon, tổng hợp số liệu, loại trừ thiết bị/mạng |
| `components/` | Header, Footer, WorkExplorer (lọc/tìm), ProjectDialog, ContactForm, ProjectThumb, TrafficTracker |
| `components/traffic/` | Dashboard, biểu đồ, định dạng số liệu của `/traffic` |
| `lib/` | Từ điển song ngữ `i18n.ts`, đọc dữ liệu `projects.ts`, `lib/traffic/` (kho, xác thực, tổng hợp, client tracker) |
| `data/projects.json` | Nguồn dữ liệu duy nhất, dùng chung cho giao diện và API |
| `server/` | Express API: `/api/projects`, `/api/catalogue`, `/api/contact`, `/api/health`, `/api/traffic/store/*` (nội bộ) |
| `docs/traffic.md` | Hướng dẫn bật, lưu trữ, loại trừ máy của bạn và quyền riêng tư cho `/traffic` |
| `scripts/` | `qa.mjs` (kiểm thử chạy thật), `capture.mjs` (ảnh trình bày), `grab-thumbs.mjs` (thumbnail dự án từ Vercel) |
| `public/thumbs/` | Ảnh thumbnail 16:10 của bốn dự án, chụp từ deployment Vercel |
| `assets/img/` | `thumb.jpg` và ảnh trong `screens/` |

## Biến môi trường

Xem `.env.example`. API mặc định `127.0.0.1:4100` (`PORT`, `HOST`); `API_ORIGIN` chỉ đổi khi tách API sang máy khác (rewrite cùng nguồn gốc dùng biến này), `NEXT_PUBLIC_SITE_URL` dùng cho metadata.

## Quan sát traffic (`/traffic`)

Trang riêng tư cho biết ngoài bạn ra đã có ai ghé portfolio chưa, kèm số người/lượt xem theo ngày, dự án được mở, liên kết được bấm và nguồn truy cập. Mở `/traffic` và nhập `TRAFFIC_ADMIN_KEY` (trong `web/.env` khi chạy local; trên Vercel cần đặt cùng giá trị).

- Chưa cấu hình kho trên Vercel: `/traffic` hiện hướng dẫn. Khuyến nghị nối **Upstash Redis / Vercel KV** (`KV_REST_API_URL` + `KV_REST_API_TOKEN`, hoặc cặp `UPSTASH_REDIS_REST_*`) để luôn ghi được kể cả khi tắt máy; hoặc dùng chế độ dự phòng qua API local (`API_ORIGIN`) khi máy bật tunnel.
- Lượt ghé localhost, bot và trình duyệt sau khi đăng nhập `/traffic` được tự động bỏ qua; có thêm nút loại trừ thiết bị / mạng để ẩn cả lượt ghé cũ của chính bạn.
- Chi tiết cài đặt, biến môi trường, quyền riêng tư và cách kiểm tra: [`docs/traffic.md`](docs/traffic.md).

Liên hệ ghi vào `server/data/messages.jsonl` (đã gitignore), không gửi email thật. Toàn bộ dự án và thông tin cá nhân là dữ liệu mẫu — thay trước khi gửi nhà tuyển dụng; xem `../docs/request.md`.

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
| `components/` | Header, Footer, WorkExplorer (lọc/tìm), ProjectDialog, ContactForm, ProjectThumb |
| `lib/` | Từ điển song ngữ `i18n.ts`, đọc dữ liệu `projects.ts` |
| `data/projects.json` | Nguồn dữ liệu duy nhất, dùng chung cho giao diện và API |
| `server/` | Express API: `/api/projects`, `/api/catalogue`, `/api/contact`, `/api/health` |
| `scripts/` | `qa.mjs` (kiểm thử chạy thật), `capture.mjs` (ảnh trình bày), `grab-thumbs.mjs` (thumbnail dự án từ Vercel) |
| `public/thumbs/` | Ảnh thumbnail 16:10 của bốn dự án, chụp từ deployment Vercel |
| `assets/img/` | `thumb.jpg` và ảnh trong `screens/` |

## Biến môi trường

Xem `.env.example`. API mặc định `127.0.0.1:4100` (`PORT`, `HOST`); `API_ORIGIN` chỉ đổi khi tách API sang máy khác (rewrite cùng nguồn gốc dùng biến này), `NEXT_PUBLIC_SITE_URL` dùng cho metadata.

Liên hệ ghi vào `server/data/messages.jsonl` (đã gitignore), không gửi email thật. Toàn bộ dự án và thông tin cá nhân là dữ liệu mẫu — thay trước khi gửi nhà tuyển dụng; xem `../docs/request.md`.

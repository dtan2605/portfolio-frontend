# Asset Manifest

## Self-drawn graphics (AI proposal — chờ duyệt, original artwork)
| Asset | File | Purpose | Pages | License |
|---|---|---|---|---|
| 21 icon line (comb, scissors, bath, brush, dog, cat, bag, cart, calendar, clock, phone, chat, pin, car, search, menu, close, check, arrow, mail, silk) | `layouts/js/icons.js` (sprite chèn inline để chạy được cả khi mở file trực tiếp) | Dịch vụ, quy trình, kênh liên hệ, UI | All | Tự vẽ cho dự án |
| Sóng lụa lớn (watermark) | inline SVG trong hero / dải CTA (sinh từ `SILK`) | Trang trí, `aria-hidden` | Home, Services, Detail, Shop, About | Tự vẽ |
| Pattern bọt | data-URI trong `styles.css` (`.bubbles`, `.ph`) | Nền khối cam kết, intro dịch vụ, khung ảnh | Home, Services, About | Tự vẽ |
| Favicon | `layouts/assets/icons/favicon.svg` | Tab trình duyệt | All | Tự vẽ |

Không dùng logo Zalo/Messenger/Facebook — nút liên hệ dùng icon trung tính + nhãn chữ.

## Photography needed (owner: chủ cửa hàng)
| ID | Mô tả | Pages | Notes |
|---|---|---|---|
| IMG-01 | Bé vừa grooming xong, nền sáng, nhìn thẳng | Home hero | Cần sự đồng ý của chủ nuôi |
| IMG-02 | Trước/sau cắt tỉa | Service detail | Đồng ý chủ nuôi |
| IMG-03 | Khu tắm sấy; khu cắt tỉa & chờ | About | — |
| IMG-04 | Nhân viên chải lông cho bé | About | Đồng ý nhân viên |
| IMG-05 | Ảnh sản phẩm nền trắng (mỗi SP 1–4 ảnh) | Shop, Product, Cart | Từ nhà cung cấp — kiểm tra quyền dùng |
| IMG-06 | Ảnh không gian spa đã làm mờ sẵn (≤200 KB, ≤1600px) | Dải CTA (`data-bg-image`) | Overlay `--color-dark` ≥ 80%; kiểm contrast lại khi có ảnh |
| MAP-01 | Google Maps embed | Contact | Khi có địa chỉ |

## Data needed
Bảng giá theo cân nặng · danh mục dịch vụ & thời lượng · danh mục sản phẩm · địa chỉ, giờ mở cửa, SĐT, Zalo, Messenger, email · chính sách đổi/hủy lịch, đổi trả, giao hàng, bảo mật · đánh giá thật (nguồn Google/Facebook).

# Track B — Storefront (Technical Plan)

Phạm vi: toàn bộ site công khai cho user/guest (ngoài `/admin/*`). Làm sau khi Track A hoàn tất. Đi tuần tự theo phase.

Phụ thuộc: nhiều phase ở đây cần các model/API đã dựng ở Track A (Category, MenuItem, SiteSetting, Comment) — không thể làm trước Track A.

---

## Phase B0 — Storefront Shell (Header/Footer dùng chung)

*Mục tiêu: layout chung cho toàn bộ trang công khai, lấy dữ liệu động từ Admin thay vì hardcode.*

1. [x] **[FE]** `app/(site)/layout.tsx` (hoặc layout gốc hiện có) — Header + Footer dùng chung cho mọi trang storefront
2. [x] **[FE]** Header — render nav từ `GET /api/menu` (đã có ở Track A Phase A5)
3. [x] **[FE]** Footer — render thông tin từ `GET /api/settings` (site name, mô tả, social links — đã có ở Track A Phase A7)
4. [x] **[FE]** Header hiển thị trạng thái đăng nhập reader (avatar/tên + dropdown Logout) khi đã có token

---

## Phase B1 — Homepage

*Mục tiêu: fix bug hiện tại và áp design đã có sẵn.*

1. [x] **[FE]** Fix bug: homepage đang gọi `GET /api/posts` và expect mảng thô — sửa lại đọc đúng field `data.posts` (response thực tế là `{posts, pagination}`)
2. [x] **[FE]** Áp design đã có cho danh sách bài viết (card/list theo thiết kế)
3. [x] **[FE]** Phân trang (dùng `pagination` đã có sẵn từ API)

---

## Phase B2 — Trang Category

*Mục tiêu: xem danh sách bài viết theo từng category.*

1. [x] **[BE]** `GET /api/posts?category=:slug` — thêm filter theo category vào endpoint public hiện có (category model đã có từ Track A Phase A4)
2. [x] **[FE]** Trang `/category/[slug]` — danh sách bài viết thuộc category đó, tái dùng UI card từ Homepage
3. [x] **[FE]** Link category trên mỗi post card (Homepage, trang chi tiết) trỏ tới trang này

---

## Phase B3 — Trang chi tiết bài viết (Post detail, Comment, Related posts)

*Mục tiêu: trang trung tâm của storefront — đọc bài, bình luận, xem bài liên quan.*

1. [x] **[FE]** Trang `/blog/[slug]` — gọi `GET /api/posts/slug/:slug` (đã có sẵn)
2. [x] **[FE]** Render nội dung bài viết (Markdown nếu content lưu dạng Markdown, dùng `react-markdown`)
3. [x] **[FE]** Hiển thị cover image, tags, category, meta title/description (dùng cho SEO tag `<head>`) — các field đã có từ Track A Phase A2/A4
4. [x] **[BE]** `POST /api/posts/:id/comments` — reader/guest gửi comment (public, không cần auth bắt buộc — nếu đã login thì gắn `userId`)
5. [x] **[BE]** `GET /api/posts/:id/comments` — lấy danh sách comment đã `approved` của bài viết (Comment model đã có từ Track A Phase A3)
6. [x] **[FE]** Comment section — danh sách comment + form gửi comment (name/content nếu guest, tự điền nếu đã đăng nhập)
7. [x] **[BE]** `GET /api/posts/:id/related` (hoặc tính ở FE dựa trên response) — lấy bài viết cùng category/tag, giới hạn vài bài
8. [x] **[FE]** Section "Bài viết liên quan" ở cuối trang chi tiết

---

## Phase B4 — Search

*Mục tiêu: tìm bài viết theo tiêu đề/nội dung.*

1. [x] **[BE]** `GET /api/posts?search=keyword` — thêm filter search (regex hoặc text index Mongo) vào endpoint public hiện có, chỉ tìm trong bài `published`
2. [x] **[FE]** Ô search trên Header, kết quả hiển thị trang `/search?q=keyword`

---

## Phase B5 — Đăng ký / Đăng nhập reader

*Mục tiêu: tách biệt với `/admin/login` hiện tại, phục vụ riêng cho reader ở storefront.*

1. [x] **[FE]** Trang `/login` (reader, khác `/admin/login`) — dùng chung `POST /api/auth/login` đã có
2. [x] **[FE]** Trang `/register` — dùng `POST /api/auth/register` đã có (luôn tạo role `reader`)
3. [x] **[BE]** `POST /api/auth/forgot-password` — gửi email/token reset (Nodemailer + Ethereal cho dev, rate limit 5/giờ, response generic chống enumeration)
4. [x] **[BE]** `POST /api/auth/reset-password` — đổi password bằng token nhận được (one-time use, rate limit 20/15 phút)
5. [x] **[FE]** Trang `/forgot-password` và `/reset-password/[token]`

---

## Phase B6 — Trang thông tin cá nhân (Profile)

*Mục tiêu: reader tự quản lý tài khoản của mình.*

1. [x] **[BE]** Thêm field `email` vào User model (hiện chỉ có `username`) — làm sớm cùng B5 item 1: login hỗ trợ cả username lẫn email qua 1 field `identifier`
2. [x] **[BE]** `GET /api/auth/me` — lấy thông tin user hiện tại từ token
3. [x] **[BE]** `PATCH /api/auth/me` — cập nhật tên/email
4. [x] **[BE]** `PATCH /api/auth/me/password` — đổi mật khẩu (yêu cầu nhập mật khẩu cũ)
5. [x] **[BE]** `GET /api/auth/me/comments` — lấy danh sách comment của user hiện tại
6. [x] **[FE]** Trang `/profile` — form sửa tên/email, form đổi mật khẩu, danh sách lịch sử bình luận

---

## Phase B7 — Tính năng xuyên suốt (Share, Dark mode)

*Mục tiêu: các tính năng nhỏ áp dụng lên trang chi tiết bài viết và toàn site.*

1. [x] **[FE]** Share button trên trang chi tiết bài viết (share link/social — không cần SDK riêng, dùng share URL chuẩn hoặc Web Share API)
2. [ ] **[FE]** Dark mode — áp design đã có, toggle lưu preference (localStorage hoặc theo hệ thống)

---

## Ghi chú chung

- Toàn bộ endpoint trong Track B (trừ các endpoint dưới `/api/auth/me/*`) đều public, không yêu cầu `requireRole('admin')`.
- Track B phụ thuộc Track A đã hoàn tất các model: Category (A4), MenuItem (A5), SiteSetting (A7), Comment (A3).
- Track C (pending, chưa lên kế hoạch chi tiết): xem `plan-track-c.md`.

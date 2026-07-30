# Track B — Storefront (Technical Plan)

Phạm vi: toàn bộ site công khai cho user/guest (ngoài `/admin/*`). Làm sau khi Track A hoàn tất. Đi tuần tự theo phase.

Phụ thuộc: nhiều phase ở đây cần các model/API đã dựng ở Track A (Category, MenuItem, SiteSetting, Comment) — không thể làm trước Track A.

---

## Phase B0 — Storefront Shell (Header/Footer dùng chung)

*Mục tiêu: layout chung cho toàn bộ trang công khai, lấy dữ liệu động từ Admin thay vì hardcode.*

1. [ ] **[FE]** `app/(site)/layout.tsx` (hoặc layout gốc hiện có) — Header + Footer dùng chung cho mọi trang storefront
2. [ ] **[FE]** Header — render nav từ `GET /api/menu` (đã có ở Track A Phase A5)
3. [ ] **[FE]** Footer — render thông tin từ `GET /api/settings` (site name, mô tả, social links — đã có ở Track A Phase A7)
4. [ ] **[FE]** Header hiển thị trạng thái đăng nhập reader (avatar/tên + dropdown Logout) khi đã có token

---

## Phase B1 — Homepage

*Mục tiêu: fix bug hiện tại và áp design đã có sẵn.*

1. [ ] **[FE]** Fix bug: homepage đang gọi `GET /api/posts` và expect mảng thô — sửa lại đọc đúng field `data.posts` (response thực tế là `{posts, pagination}`)
2. [ ] **[FE]** Áp design đã có cho danh sách bài viết (card/list theo thiết kế)
3. [ ] **[FE]** Phân trang (dùng `pagination` đã có sẵn từ API)

---

## Phase B2 — Trang Category

*Mục tiêu: xem danh sách bài viết theo từng category.*

1. [ ] **[BE]** `GET /api/posts?category=:slug` — thêm filter theo category vào endpoint public hiện có (category model đã có từ Track A Phase A4)
2. [ ] **[FE]** Trang `/category/[slug]` — danh sách bài viết thuộc category đó, tái dùng UI card từ Homepage
3. [ ] **[FE]** Link category trên mỗi post card (Homepage, trang chi tiết) trỏ tới trang này

---

## Phase B3 — Trang chi tiết bài viết (Post detail, Comment, Related posts)

*Mục tiêu: trang trung tâm của storefront — đọc bài, bình luận, xem bài liên quan.*

1. [ ] **[FE]** Trang `/blog/[slug]` — gọi `GET /api/posts/slug/:slug` (đã có sẵn)
2. [ ] **[FE]** Render nội dung bài viết (Markdown nếu content lưu dạng Markdown, dùng `react-markdown`)
3. [ ] **[FE]** Hiển thị cover image, tags, category, meta title/description (dùng cho SEO tag `<head>`) — các field đã có từ Track A Phase A2/A4
4. [ ] **[BE]** `POST /api/posts/:id/comments` — reader/guest gửi comment (public, không cần auth bắt buộc — nếu đã login thì gắn `userId`)
5. [ ] **[BE]** `GET /api/posts/:id/comments` — lấy danh sách comment đã `approved` của bài viết (Comment model đã có từ Track A Phase A3)
6. [ ] **[FE]** Comment section — danh sách comment + form gửi comment (name/content nếu guest, tự điền nếu đã đăng nhập)
7. [ ] **[BE]** `GET /api/posts/:id/related` (hoặc tính ở FE dựa trên response) — lấy bài viết cùng category/tag, giới hạn vài bài
8. [ ] **[FE]** Section "Bài viết liên quan" ở cuối trang chi tiết

---

## Phase B4 — Search

*Mục tiêu: tìm bài viết theo tiêu đề/nội dung.*

1. [ ] **[BE]** `GET /api/posts?search=keyword` — thêm filter search (regex hoặc text index Mongo) vào endpoint public hiện có, chỉ tìm trong bài `published`
2. [ ] **[FE]** Ô search trên Header, kết quả hiển thị trang `/search?q=keyword`

---

## Phase B5 — Đăng ký / Đăng nhập reader

*Mục tiêu: tách biệt với `/admin/login` hiện tại, phục vụ riêng cho reader ở storefront.*

1. [ ] **[FE]** Trang `/login` (reader, khác `/admin/login`) — dùng chung `POST /api/auth/login` đã có
2. [ ] **[FE]** Trang `/register` — dùng `POST /api/auth/register` đã có (luôn tạo role `reader`)
3. [ ] **[BE]** `POST /api/auth/forgot-password` — gửi email/token reset (cần cấu hình gửi email — quyết định provider lúc triển khai)
4. [ ] **[BE]** `POST /api/auth/reset-password` — đổi password bằng token nhận được
5. [ ] **[FE]** Trang `/forgot-password` và `/reset-password/[token]`

---

## Phase B6 — Trang thông tin cá nhân (Profile)

*Mục tiêu: reader tự quản lý tài khoản của mình.*

1. [ ] **[BE]** Thêm field `email` vào User model (hiện chỉ có `username`)
2. [ ] **[BE]** `GET /api/auth/me` — lấy thông tin user hiện tại từ token
3. [ ] **[BE]** `PATCH /api/auth/me` — cập nhật tên/email
4. [ ] **[BE]** `PATCH /api/auth/me/password` — đổi mật khẩu (yêu cầu nhập mật khẩu cũ)
5. [ ] **[BE]** `GET /api/auth/me/comments` — lấy danh sách comment của user hiện tại
6. [ ] **[FE]** Trang `/profile` — form sửa tên/email, form đổi mật khẩu, danh sách lịch sử bình luận

---

## Phase B7 — Tính năng xuyên suốt (Share, Bookmark, Dark mode)

*Mục tiêu: các tính năng nhỏ áp dụng lên trang chi tiết bài viết và toàn site.*

1. [ ] **[FE]** Share button trên trang chi tiết bài viết (share link/social — không cần SDK riêng, dùng share URL chuẩn hoặc Web Share API)
2. [ ] **[BE]** Thêm field `bookmarkedPosts` (mảng ref Post) vào User model
3. [ ] **[BE]** `POST /api/auth/me/bookmarks/:postId` và `DELETE /api/auth/me/bookmarks/:postId` — thêm/xoá bookmark
4. [ ] **[FE]** Nút Bookmark trên post card và trang chi tiết (yêu cầu đã đăng nhập)
5. [ ] **[FE]** Mục "Bài viết đã lưu" trong trang `/profile`
6. [ ] **[FE]** Dark mode — áp design đã có, toggle lưu preference (localStorage hoặc theo hệ thống)

---

## Ghi chú chung

- Toàn bộ endpoint trong Track B (trừ các endpoint dưới `/api/auth/me/*`) đều public, không yêu cầu `requireRole('admin')`.
- Track B phụ thuộc Track A đã hoàn tất các model: Category (A4), MenuItem (A5), SiteSetting (A7), Comment (A3).
- Track C (pending, chưa lên kế hoạch chi tiết): xem `plan-track-c.md`.

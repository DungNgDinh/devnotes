# Blog Website — Feature Plan

## Phase 1 — Hoàn thiện nền móng (đang dang dở)
*Mục tiêu: hiểu CRUD hoàn chỉnh end-to-end*

- [x] **[BE]** Fix `post.remove()` → `deleteOne()` (bug hiện tại)
- [x] **[BE]** Thêm tên database vào `MONGODB_URI`
- [x] **[FE]** Dùng `API_ENDPOINTS` từ `src/config/api.ts` thay vì hardcode lại trong từng file
- [x] **[FE]** Implement nút **Delete** bài viết trên dashboard (confirm trước khi xóa)
- [x] **[FE]** Implement nút **Create Post** — modal hoặc trang riêng với form title + content
- [x] **[FE]** Implement nút **Edit Post** — load data hiện tại vào form, submit PUT request
- [x] **[FE]** Homepage load danh sách bài viết thật từ API

---

## Phase 2 — Auth nâng cao
*Mục tiêu: hiểu JWT lifecycle, protected routes, session management*

- [x] ~~**[BE]** Bảo vệ `/api/auth/register` bằng một secret key trong header~~ → thay bằng thiết kế role-based bên dưới (secret-header cho `/register` không phù hợp khi `reader` là role public tự đăng ký được)
- [x] **[BE]** Thêm `POST /api/auth/logout` — blacklist token bằng in-memory Set (sau nâng lên Redis)
- [x] **[BE]** Middleware phân quyền — phân biệt `role: admin` vs `role: reader`
  - User model: thêm field `role` (`enum: ['admin', 'reader']`, `default: 'reader'`)
  - `POST /api/auth/register` — public, không cần secret, luôn tạo `role: 'reader'` (không nhận `role` từ client)
  - `POST /api/auth/login` — nhúng `role` vào JWT payload (`{ userId, role }`)
  - Middleware mới `requireRole(role)` — đọc `req.user.role`, không khớp → 403
  - Áp `requireRole('admin')` cho `POST/PUT/DELETE /api/posts`; `GET /api/posts` chỉ cần `authMiddleware`
  - Script seed `backend/scripts/createAdmin.js` — tạo admin trực tiếp qua Mongoose (thay thế endpoint public đã bỏ), chạy tay khi cần thêm admin
  - Bỏ `REGISTER_SECRET` khỏi `.env` / `.env.example` (không còn dùng)
- [x] **[FE]** Tự động redirect về `/admin/login` khi token hết hạn (handle 401 response)
- [x] **[FE]** Nút Logout xóa token khỏi localStorage và redirect
- [x] **[FE]** Phân tách rõ 2 khu vực theo role:
  - `/admin/login`: dùng `jwt-decode` để đọc `role` từ token trả về — nếu `role !== 'admin'` thì từ chối, không lưu token, không redirect vào dashboard
  - `/admin/dashboard`: ngoài check có token, decode kiểm tra thêm `role === 'admin'`, sai thì xóa token + redirect ra `/admin/login`
  - Trang login/register cho `reader` ở storefront để sau (Phase 3/4, khi có tính năng đọc/comment/save thật)

---

## Phase 3 — Tính năng blog thực sự
*Mục tiêu: data modeling phức tạp hơn, query MongoDB*

- [x] **[BE]** Thêm field `slug`, `status` (draft/published) vào Post model (`excerpt` bỏ qua — FE tự truncate khi cần)
- [x] **[BE]** `GET /api/posts` public — chỉ trả về bài `published`, thêm pagination (`?page=1&limit=10`)
- [x] **[BE]** `GET /api/posts/admin` admin only — trả toàn bộ bài (draft + published), dùng middleware `authMiddleware` + `requireRole('admin')` hiện có
- [x] **[BE]** `GET /api/posts/slug/:slug` — truy cập bài viết qua slug (public, chỉ trả `published`); đồng thời fix `GET /api/posts/:id` hiện đang lộ cả bài `draft` — filter thêm `status: 'published'`
- [x] **[BE]** Thêm **Tags** — mảng string trên Post model, filter theo tag (`?tag=nodejs`, hỗ trợ nhiều tag phân cách bởi dấu phẩy, logic OR)
- [ ] **[FE]** Dashboard dùng `GET /api/admin/posts`, thêm nút Publish/Unpublish per row
- [ ] **[FE]** Trang chi tiết bài viết `/blog/[slug]`
- [ ] **[FE]** Render Markdown content (dùng `react-markdown`)
- [ ] **[FE]** Filter bài viết theo tag trên Homepage

---

## Phase 4 — Comment system
*Mục tiêu: quan hệ giữa các collection trong MongoDB, nested data*

- [ ] **[BE]** Tạo `Comment` model — liên kết với `Post` qua `postId`
- [ ] **[BE]** `POST /api/posts/:id/comments` — thêm comment (public, không cần auth)
- [ ] **[BE]** `GET /api/posts/:id/comments` — lấy comments của một bài
- [ ] **[BE]** `DELETE /api/comments/:id` — xóa comment (admin only)
- [ ] **[FE]** Hiển thị comment list dưới bài viết
- [ ] **[FE]** Form gửi comment (name + content)
- [ ] **[FE]** Dashboard quản lý comment

---

## Phase 5 — Upload ảnh & Media
*Mục tiêu: xử lý file, lưu trữ ngoài DB*

- [ ] **[BE]** Upload ảnh với `multer` — lưu local hoặc Cloudinary
- [ ] **[BE]** Thêm field `coverImage` vào Post model
- [ ] **[FE]** Input upload ảnh trong form tạo/edit bài viết
- [ ] **[FE]** Hiển thị cover image trên card bài viết

---

## Phase 6 — Production readiness
*Mục tiêu: hiểu những gì cần làm trước khi deploy*

- [ ] **[BE]** Validation input dùng `express-validator` (không tin tưởng dữ liệu từ client)
- [ ] **[BE]** Rate limiting với `express-rate-limit` (chống spam)
- [ ] **[BE]** Logging với `morgan`
- [ ] **[BE]** Centralized error handler thay vì try/catch rải rác
- [ ] **[FE]** Loading states và error states đầy đủ
- [ ] **[FE]** SEO cơ bản — `<title>`, `<meta description>` cho từng trang
- [ ] **Deploy** — Backend lên Render, Frontend lên Vercel, MongoDB Atlas

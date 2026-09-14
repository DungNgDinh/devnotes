# Track A — Admin Panel (Technical Plan)

Phạm vi: toàn bộ khu vực quản trị `/admin/*`. Làm tuần tự theo phase, không nhảy phase khi phase trước chưa xong.

Menu cuối cùng trong Admin Panel: Dashboard, Posts, Comments, Categories, Menu, Users, Site Settings.

---

## Phase A0 — Admin Shell (nền tảng, làm trước tiên)

*Mục tiêu: có một khung admin dùng chung cho mọi trang phía sau, tránh lặp lại auth-guard như hiện tại.*

1. [x] **[FE]** `app/admin/layout.tsx` — layout riêng biệt hoàn toàn cho `/admin/*`, không kế thừa style/header/footer của storefront
2. [x] **[FE]** Component `AdminSidebar` — nav tĩnh với 7 mục: Dashboard, Posts, Comments, Categories, Menu, Users, Settings
3. [x] **[FE]** Auth guard tập trung tại layout: kiểm tra token + `role === 'admin'` một lần duy nhất ở `admin/layout.tsx`, xoá các check `useEffect` rải rác trong từng page hiện tại (dashboard đang tự check riêng)
4. [x] **[FE]** Xử lý 401 tập trung (redirect `/admin/login`) qua interceptor của hàm `apiFetch` dùng chung, không lặp lại ở từng page

---

## Phase A1 — Dashboard tổng quan

*Mục tiêu: trang chủ của khu Admin, hiển thị số liệu nhanh.*

1. [x] **[BE]** `GET /api/admin/stats` — trả về: tổng số post (theo status draft/published), tổng comment (theo trạng thái chờ duyệt/đã duyệt), tổng số user
2. [x] **[FE]** Trang `/admin` (hoặc `/admin/dashboard`) — hiển thị số liệu dạng card/stat, không cần biểu đồ phức tạp ở giai đoạn này
3. [x] **[FE]** Trang `/admin/login` — reskin theo Claude Design mockup (Bloom & Co. tokens), field Username thay Email, show/hide password, remember-me (UI-only, chưa đổi JWT expiry)
4. [ ] **[BE][FE]** Forgot password cho admin — cơ chế gửi reset token (email SMTP thật hay log server console) CHƯA CHỐT, làm ngay sau khi trang login xong. Không implement ở bước này.

---

## Phase A2 — Post management (hoàn thiện, gộp Tag/Media/SEO vào config bài viết)

*Mục tiêu: dashboard Post hoạt động đúng với API hiện có, mở rộng form để chứa tag, media, SEO ngay trong 1 bài viết. Post edit tách thành trang riêng theo đúng layout 2 cột của Claude Design mockup (quyết định lại — không dùng modal nữa).*

1. [x] **[FE]** Fix bug: dashboard đang gọi API public (`/api/posts`, chỉ trả published) và expect mảng thô — đổi sang gọi `GET /api/posts/admin` (trả toàn bộ status) và đọc đúng field `data.posts` thay vì coi response là array
2. [x] **[FE]** Thêm input **Tags** vào form Create/Edit Post (text input, phân cách bởi dấu phẩy — backend đã hỗ trợ mảng string + lowercase/trim)
3. [x] **[FE]** Thêm toggle **Status** (draft/published) vào form Create/Edit Post, và nút Publish/Unpublish nhanh ngay trên từng dòng trong bảng danh sách
4. [x] **[BE]** Thêm field `coverImage` (string URL) vào Post model
5. [x] **[BE]** Endpoint upload ảnh — `POST /api/posts/upload-cover`, dùng `multer`, lưu local disk (`backend/uploads/`, serve static) — Cloudinary sẽ đổi sang lúc deploy thật
6. [x] **[FE]** Input upload cover image trong form Post, preview ảnh đã chọn
7. [x] **[BE]** Thêm field `seo` (object: `metaTitle`, `metaDescription`) vào Post model
8. [x] **[FE]** Thêm 2 input **Meta title** / **Meta description** trong cùng form Post (section thu gọn "SEO settings")
9. [x] **[FE]** Bỏ modal Create/Edit Post — tách thành trang riêng theo layout 2 cột của design (nội dung chính bên trái: Title/Content/SEO; sidebar bên phải: Status/Category/Tags/Cover image)
10. [x] **[FE]** Pagination cho bảng Posts, dùng `pagination` đã có sẵn từ `GET /api/posts/admin`
11. [x] **[FE]** Search input trên trang Posts — chỉ UI (ô input hiển thị), chưa nối logic lọc (xem item 13)
12. [x] **[FE]** Tab Write/Preview cho Content trong trang edit — chỉ UI chuyển tab, chưa render Markdown thật (xem item 14)
13. [x] **[FE/BE]** Search function thật — backend `?search=` filter theo `title` (regex), hoặc theo `tags` nếu gõ có tiền tố `#` (vd `#react`); frontend debounce ~350ms trước khi gọi API
14. [ ] **[FE]** Markdown rendering thật cho tab Preview (dùng `react-markdown`, có thể dùng chung lib với yêu cầu render Markdown ở trang blog công khai — Phase 3)

---

## Phase A3 — Comment management

*Mục tiêu: xây mới hoàn toàn (backend chưa có Comment model), phục vụ duyệt/xoá từ Admin Panel.*

1. [x] **[BE]** Tạo `Comment` model — fields: `postId` (ref Post), `content`, `authorName` hoặc `userId` (nếu reader đã đăng nhập), `status` (`pending`/`approved`/`spam`), `createdAt`
2. [x] **[BE]** `GET /api/admin/comments` — danh sách toàn bộ comment mọi status, có filter theo status, phân trang (populate `postId` → title/slug, `userId` → username)
3. [x] **[BE]** `PATCH /api/admin/comments/:id` — đổi status, cho phép cả 3 giá trị `pending`/`approved`/`spam` (không chỉ approve/spam — quyết định lại để hỗ trợ "Unapprove"/restore về pending từ FE)
4. [x] **[BE]** `DELETE /api/admin/comments/:id` — xoá comment, protected bởi `requireRole('admin')`
5. [x] **[FE]** Trang `/admin/comments` (list) + `/admin/comments/[id]` (detail) — filter theo status, nút Approve/Restore to pending/Spam/Delete, theo đúng design mới nhất (Claude Design "Devnotes" project). Phát sinh thêm `GET /api/admin/comments/:id` ở BE để phục vụ trang detail. Ghi chú: endpoint public để reader gửi comment (`POST /api/posts/:id/comments`) thuộc Track B, chỉ list/quản lý ở đây.

---

## Phase A4 — Category management

*Mục tiêu: thêm phân loại chính thức (1 bài thuộc 1 category), khác với Tag (nhiều-nhiều, chỉ phục vụ filter).*

1. [x] **[BE]** Tạo `Category` model — fields: `name` (unique), `slug` (auto từ name, không random suffix — khác Post vì category do admin đặt tên cố ý, không kỳ vọng trùng)
2. [x] **[BE]** `GET /api/categories` (public) và `GET/POST/PUT/DELETE /api/admin/categories` (CRUD, admin only) — duplicate name/slug bắt lỗi Mongo code `11000`, trả `400 { message: 'Category name already exists' }`
3. [x] **[BE]** Thêm field `category` (ref `Category`, optional — `default: null`, tránh vỡ validation cho post cũ chưa gán category) vào Post model, wiring vào `createPost`/`updatePost`
4. [x] **[BE][FE]** Đồng bộ lại route Post: tách toàn bộ route admin-only (`GET /admin`, `GET /admin/:id`, `POST /`, `POST /upload-cover`, `PUT /:id`, `DELETE /:id`) từ `post.route.js` sang `admin.route.js`, đổi path sang `/api/admin/posts*`. `post.route.js` chỉ còn giữ route public: `GET /`, `GET /slug/:slug`, `GET /:id`. FE: thêm `API_ENDPOINTS.ADMIN.POSTS`, cập nhật `admin/dashboard/page.tsx`, `admin/posts/page.tsx`, `admin/posts/[id]/page.tsx`, `components/admin/PostForm.tsx` sang endpoint mới — `tsc --noEmit` pass, không còn chỗ nào gọi path `/admin` cũ.
5. [x] **[FE]** Trang `/admin/categories` (list) + `/admin/categories/new` + `/admin/categories/[id]` (form, tách trang riêng thay vì modal theo design mới — dùng chung component `CategoryForm.tsx`, mirror `PostForm.tsx`). Fetch edit dùng lại `GET /api/admin/categories` (full list, không phân trang) rồi tìm theo id ở client, không cần thêm endpoint riêng. **[BE]** bổ sung `postCount` vào `getCategories`, bổ sung `slug` vào `updateCategory` để khớp form.
6. [x] **[FE]** Thêm dropdown chọn **Category** vào form Create/Edit Post. `PostForm.tsx` fetch `GET /api/admin/categories`, thêm `<select>` giữa Status và Tags trong sidebar, submit `category: id || null`. Không cần đổi BE — `createPost`/`updatePost` đã nhận `category` từ item 3.
7. [x] **[BE][FE]** Hiển thị tên category trong bảng danh sách Posts — BE: `getAdminPosts` thêm `.populate('category', 'name slug')`. FE: `admin/posts/page.tsx` thêm field `category` vào type `Post`, thêm cột "Category" trong table (sau Title, trước Status), hiển thị `post.category?.name ?? '—'`.
8. [x] **[BE][FE]** Filter Posts theo category — BE: `getAdminPosts` nhận `?category=<id>`, validate bằng `mongoose.Types.ObjectId.isValid()` trước khi đưa vào filter (tránh CastError 500). FE: `admin/posts/page.tsx` thêm dropdown filter category cạnh ô search, chọn xong gọi lại API kèm `&category=id`, reset `page` về 1.

---

## Phase A5 — Menu management

*Mục tiêu: cho phép admin cấu hình menu điều hướng hiển thị ở Storefront mà không cần sửa code.*

1. [x] **[BE]** Tạo `MenuItem` model — fields: `label`, `url` (hoặc `linkType` + `refId` nếu muốn trỏ tới Category/Post cụ thể), `order` (số thứ tự hiển thị), `parentId` (optional, nếu cần menu con)
2. [x] **[BE]** `GET /api/menu` (public, cho storefront lấy menu hiển thị) và `GET/POST/PUT/DELETE /api/admin/menu` (CRUD, admin only)
3. [x] **[FE]** Trang `/admin/menu` — danh sách menu item, thêm/sửa/xoá, sắp xếp thứ tự (kéo-thả hoặc input số order đơn giản trước)

---

## Phase A6 — User management

*Mục tiêu: admin xem và quản lý tài khoản user (hiện chưa có bất kỳ endpoint nào ngoài register/login).*

1. [x] **[BE]** `GET /api/admin/users` — danh sách user (ẩn password), phân trang
2. [x] **[BE]** `PATCH /api/admin/users/:id` — đổi `role` (admin/reader), khoá/mở tài khoản (thêm field `isActive` vào User model)
3. [x] **[BE]** `DELETE /api/admin/users/:id` — xoá user (cân nhắc: chặn không cho admin tự xoá chính mình)
4. [x] **[FE]** Trang `/admin/users` — bảng danh sách user, đổi role, khoá/mở, xoá

---

## Phase A7 — Site Settings

*Mục tiêu: các cấu hình chung của site, quản lý tập trung thay vì hardcode trong frontend.*

1. [x] **[BE]** Tạo `SiteSetting` model (singleton document) — fields: `siteName`, `siteDescription`, `logoUrl`, `socialLinks` (facebook/twitter/instagram), `theme.light`/`theme.dark` (bg/headerBg/text/border, default theo Bloom & Co. palette)
2. [x] **[BE]** `GET /api/settings` (public, cho storefront đọc) và `PUT /api/admin/settings` (admin only, update, upsert singleton). Bổ sung `POST /api/admin/settings/upload-logo` (admin only, multer, trả `{ url }` giống cơ chế `upload-cover` của Post)
3. [x] **[FE]** Trang `/admin/settings` — form cập nhật các field trên (site info, logo upload, social links, theme colors light/dark)

---

## Ghi chú chung

- Mọi endpoint `/api/admin/*` đều qua `authMiddleware` + `requireRole('admin')` như pattern hiện có ở `/api/posts/admin`.
- Không làm Track B (Storefront) song song — theo quyết định đã chốt, Track A đi hết trước.
- Track C (pending, chưa lên kế hoạch chi tiết): xem `plan-track-c.md`.

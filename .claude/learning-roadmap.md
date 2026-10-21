# MERN Stack — Lộ trình học tiếp theo

Đánh giá dựa trên pet project `blog-website` (2026-10-21). Đã nắm vững: CRUD + quan hệ dữ liệu (ref/populate), REST API design (role-based middleware, pagination, filter/search), JWT auth đầy đủ vòng đời (login/logout/blacklist/reset password với rate limit 2 tầng), file upload (multer), gửi mail (nodemailer), Next.js App Router (route groups, nested layouts, client/server component).

Mức hiện tại: **junior MERN vững**, không còn "làm quen" nữa. Dưới đây là thứ tự ưu tiên để lên mid-level — tất cả đều có thể làm ngay trong chính project này (map vào Phase 6 của `plan.md`).

## 1. Testing
Chưa có bất kỳ unit/integration test nào. Đây là gap lớn nhất so với yêu cầu mid/senior.
- BE: Jest + Supertest cho các route (auth, posts, comments)
- FE: React Testing Library cho component/form

## 2. Validation tầng framework
Hiện tự check tay (`if (!oldPassword...)`) rải rác trong controller. Chuyển sang `express-validator` hoặc `zod` để validate tập trung, nhất quán.

## 3. Error handling tập trung
Mỗi route tự try/catch riêng lẻ. Cần centralized error middleware ở Express thay vì lặp lại logic.

## 4. React Query / SWR ở FE
Đang dùng `useState` + `fetch` thủ công — pattern lặp lại ở gần như mọi trang (`admin/posts`, `admin/users`...): tự khai `data`/`loading`/`error` + `useEffect` fetch tay. Đây là "server state" (dữ liệu sống ở server, FE chỉ mượn tạm) nhưng đang bị quản lý như "client state" thuần UI — dùng sai công cụ.

Vấn đề cụ thể mà cách làm tay đang gặp/sẽ gặp, và React Query/SWR giải quyết:
- **Cache tự động** — rời trang rồi quay lại không phải fetch lại từ đầu + chờ loading; hiện cache cũ ngay rồi refetch ngầm (stale-while-revalidate).
- **Tự động revalidate** — sau khi `PATCH`/`POST` thành công, không cần tự gọi lại `fetchXxx()` tay; gọi `invalidateQueries` là mọi nơi dùng cache đó tự fetch lại.
- **Optimistic update** — ví dụ nút Approve/Spam ở `admin/comments`: update UI ngay lập tức, gọi API nền, rollback nếu fail. UX mượt hơn thay vì đợi response mới update (như Twitter like, Trello drag-drop).
- **Dedupe request** — 2 component cùng cần chung data (vd sidebar + main cùng cần category list) không bị gọi API trùng lặp.
- **Retry/pagination/infinite-scroll có sẵn hook**, không phải tự viết lại như `Pagination.tsx` hiện tại.

JD MERN hay yêu cầu vì hầu hết app thực tế có nhiều màn hình fetch API, pattern tay dễ bug (quên cleanup, cache stale) — công ty muốn chuẩn hóa bằng thư viện thay vì mỗi dev tự implement lại.

Gợi ý thực hành: chọn 1 trang đơn giản nhất (`admin/categories/page.tsx`) chuyển từ `useState`+`fetch` sang `@tanstack/react-query` (`useQuery` cho GET, `useMutation` + `invalidateQueries` cho POST/PUT/DELETE), so sánh trước/sau rồi nhân rộng dần.

## 5. Deploy thật lên production
Chưa deploy (Backend → Render, Frontend → Vercel, MongoDB → Atlas, đã nằm sẵn trong Phase 6 của `plan.md` nhưng chưa làm).

## 6. TypeScript hoá Backend
FE đã TypeScript, BE vẫn JS thuần. Nhiều công ty MERN yêu cầu TS full-stack.

## Các gap khác (ưu tiên thấp hơn, note lại để không quên)
- MongoDB index/aggregation pipeline cho query ở quy mô lớn, tránh N+1 populate
- Refresh token thay vì JWT phẳng 7 ngày
- Helmet, CORS policy chặt, cân nhắc CSRF

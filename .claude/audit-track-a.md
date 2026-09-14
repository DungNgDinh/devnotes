# Audit Track A — Senior Review (2026-09-14)

Đánh giá code Track A (Admin Panel, Phase A0–A7) sau khi hoàn tất, dưới góc nhìn senior MERN. Mục đích: ghi lại để tự cải thiện, không phải để sửa ngay.

## 1. Chỗ nào chỉ đủ cho project nhỏ — hệ thống lớn sẽ làm khác

**Token blacklist trong RAM** (`backend/src/utils/tokenBlacklist.js`)
- `Set` trong memory → mất khi restart, không share giữa nhiều instance.
- Hệ thống lớn: Redis với TTL = thời gian còn lại của token, hoặc bỏ blacklist mà dùng access token ngắn hạn (5-15p) + refresh token.

**`JWT_SECRET` có fallback hardcode** (`'secret_key_blog'` ở `auth.route.js` và `auth.middleware.js`)
- Nếu quên set env var, app vẫn chạy êm với secret công khai trong source.
- Hệ thống lớn: fail-fast (throw nếu thiếu `JWT_SECRET`), không bao giờ có default cho secret.

**Không có refresh token / short-lived access token**
- JWT sống 7 ngày, không cách nào revoke ngoài blacklist.
- Hệ thống lớn: access token ngắn (phút) + refresh token dài hạn lưu DB (revoke được), rotate mỗi lần dùng.

**Phân quyền chỉ có 1 role check kiểu boolean** (`requireRole('admin')`)
- Đủ cho 2 role admin/reader.
- Hệ thống lớn: RBAC/ACL phức tạp hơn (permission theo resource, ownership check — vd user chỉ sửa comment của chính mình).

**Upload file lưu local disk** (`backend/uploads/`, serve qua `express.static`)
- Không scale khi nhiều instance/container (mỗi instance disk riêng), không CDN, không backup riêng.
- Hệ thống lớn: S3/GCS + CDN, presigned upload URL thay vì proxy qua server.

**Pagination bằng `skip/limit`** (dùng ở posts, comments, users)
- `skip` trên MongoDB phải quét qua N document bị bỏ, chậm dần khi N lớn (deep pagination).
- Hệ thống lớn: cursor-based pagination (`_id > lastId` hoặc `createdAt < lastCreatedAt`).

**`category.controller.js` tính `postCount` bằng N+1 query**
```js
const withPostCount = await Promise.all(categories.map(async (cat) => ({
  ...cat.toObject(),
  postCount: await Post.countDocuments({ category: cat._id }),
})));
```
Ổn với ít category, nhưng đây là N+1 pattern. Hệ thống lớn: 1 aggregation (`$group` theo category).

**Không có rate limiting, không có validation layer riêng** (Joi/Zod/express-validator)
- Body destructure thẳng từ `req.body`, dựa hoàn toàn vào Mongoose schema validate.
- Không rate-limit route login → dễ brute-force.
- Hệ thống lớn: validation middleware tường minh + rate limiter, đặc biệt cho login.

**Không có logging/observability, không có centralized error handler**
- Mỗi controller tự try/catch rồi trả `err.message` thẳng ra client (rò rỉ chi tiết lỗi nội bộ).
- Hệ thống lớn: error middleware tập trung, log có structure (Winston/Pino), không leak stack/message thô.

**Single MongoDB, không transaction**
- Thao tác nhiều bước (reorder menu bằng `bulkWrite`, update post+category) không có transaction.
- Hệ thống lớn: transaction hoặc event-driven consistency khi ghi đồng thời nhiều.

## 2. Code Track A đã tối ưu chưa

Nhìn chung sạch, nhất quán, không over-engineering — tốt cho pet project. Vài điểm đáng sửa thật sự:

**Bug/rủi ro thật:**
- `category.controller.js`: N+1 postCount — nên sửa bằng aggregate. Đây là chỗ đáng sửa nhất, không phải "chỉ hệ thống lớn mới cần".
- `post.model.js` sinh slug bằng `Math.random().toString(36).slice(2,6)` — không đảm bảo unique thật; nếu trùng, `save()` throw lỗi generic 500 thay vì retry sinh slug khác.
- Thiếu index rõ ràng ngoài `comment.model.js` (`{postId:1, status:1}`). `Post` không có compound index cho `status` + sort `createdAt` dùng ở mọi list query — sẽ chậm khi data lớn.
- `getAdminPosts` search theo tag dùng `$regex` trên mảng string — không tận dụng index tốt; nên đổi sang `$in` (exact match) hoặc text index nếu cần scale.

**Lặp code (không sai, chỉ có thể rút gọn):**
- Pattern `page/limit/skip` copy-paste giống hệt nhau ở post/comment/user controller — nên tách helper `paginate(req.query)`.
- Pattern try/catch trả `res.status(500).json({message: err.message})` lặp ở gần mọi handler — dùng `express-async-handler` + error middleware tập trung sẽ gọn hơn và tránh leak lỗi.

Kết luận: không có bug nghiêm trọng, chỉ vài chỗ N+1/thiếu index/lặp code — bình thường ở quy mô pet project.

## 3. Đánh giá tổng thể — tính ứng dụng thực tế

**Điểm tốt, đáng khen cho pet project vừa học vừa làm:**
- Tách route public/admin rõ ràng — thói quen kiến trúc REST đúng chuẩn.
- Auth flow đúng bài: JWT payload tối giản, role không bao giờ lấy từ client khi register (chống privilege escalation).
- Regex escape khi build search filter (`escapeRegex`) — có ý thức về ReDoS/injection.
- Có self-protection (admin không tự xóa/tự hạ quyền chính mình) — edge case thực tế hay bị bỏ qua.
- Upload có validate MIME type + giới hạn size + tên file random (chống overwrite/path traversal qua filename).
- Populate chọn field cụ thể thay vì cả document — biết tiết kiệm băng thông.

**Tính ứng dụng vào dự án thực tế:** cao ở phần tư duy, thấp hơn ở phần hạ tầng.
- Kỹ năng học được — thiết kế REST resource, JWT + role middleware, CRUD pattern dùng chung component, file upload validation, pagination — dùng được ở bất kỳ dự án MERN nào, kể cả enterprise.
- Cần học thêm khi lên "hệ thống lớn": refresh token/session strategy, centralized error handling, validation schema (Zod/Joi), observability (logging/tracing/metrics), horizontal scaling (stateless auth, object storage, cache layer), test coverage (repo hiện chưa có test), CI/CD, rate limiting/security headers.

**Nhận xét:** mức code của dev đã nắm vững CRUD + auth cơ bản, đang ở ngưỡng chuyển từ "làm được app chạy" sang "làm được app chịu tải". Bước tiếp theo hợp lý nhất: quay lại refactor các mục ở phần 1–2 (đặc biệt error handling tập trung, validation layer, aggregate thay N+1) — đó là kỹ năng phân biệt junior/mid với senior trong thực tế, hơn là thêm feature mới.

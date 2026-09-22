# Track C — Ý tưởng tương lai (chưa lên plan technical)

Danh sách ý tưởng đã note lại để cân nhắc sau, chưa có thứ tự ưu tiên, chưa có thiết kế kỹ thuật.

1. Lên lịch đăng bài (Schedule publish) — chọn ngày/giờ tự động chuyển draft → published
2. Revision history / version control cho bài viết
3. Multi-role nâng cao (editor, contributor...) — hiện chỉ có admin/reader
4. Newsletter / subscriber management
5. Activity log / audit trail cho hành động của admin
6. Trang tác giả (Author page) — tính sau, hiện tại mỗi admin đều có thể đăng bài, chưa cần phân biệt tác giả
7. Reaction/Like bài viết
8. Multi-language
9. Bookmark bài viết — thêm field `bookmarkedPosts` (mảng ref Post) vào User model, `POST`/`DELETE /api/auth/me/bookmarks/:postId`, nút Bookmark trên post card/trang chi tiết, mục "Bài viết đã lưu" trong `/profile` (kéo ra khỏi Track B Phase B7, chưa cần thiết ngay)

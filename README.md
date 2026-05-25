# 📚 BookShop - Hệ sinh thái Thương mại Điện tử Sách Toàn diện

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 📖 1. Tổng quan Dự án
**BookShop** là một nền tảng thương mại điện tử hiện đại dành riêng cho những người yêu sách. Dự án không chỉ là một trang web bán hàng đơn thuần mà còn là một hệ sinh thái kết nối giữa độc giả và tri thức, tích hợp các yếu tố tương tác (Minigame) và các chiến dịch marketing thông minh (Flash Sale, Voucher).

Hệ thống được xây dựng trên nền tảng **Next.js 15** và **Supabase**, tối ưu hóa tối đa cho hiệu suất, bảo mật và khả năng mở rộng. Với thiết kế hiện đại, responsive hoàn toàn, BookShop mang lại trải nghiệm mua sắm mượt mà trên mọi thiết bị.

## 🎯 2. Mục tiêu dự án
- **Trải nghiệm người dùng:** Giao diện tối giản, sang trọng (Modern & Clean UI), tốc độ tải trang cực nhanh.
- **Tính năng toàn diện:** Hỗ trợ đầy đủ vòng đời khách hàng từ lúc tìm kiếm đến lúc nhận hàng và đánh giá.
- **Hệ thống quản trị mạnh mẽ:** Cung cấp bộ công cụ tối ưu cho Admin để vận hành và giám sát toàn bộ hoạt động kinh doanh.
- **Tính bảo mật:** Áp dụng Row Level Security (RLS) của Supabase và bảo mật Server-side tuyệt đối với Server Actions.

---

## ✨ 3. Phân tích Chức năng Chi tiết

### 3.1. Nhóm chức năng Khách hàng (Public & Customer)
- **Trang chủ (Home):** 
  - Banner Hero Carousel bắt mắt.
  - Danh sách sách mới nhất, sách bán chạy.
  - Các bài viết Blog tiêu biểu.
- **Tìm kiếm & Lọc:**
  - Tìm kiếm thông minh theo tên sách, tác giả (hỗ trợ không dấu, không phân biệt hoa thường).
  - Gợi ý kết quả ngay khi người dùng đang nhập (Search Suggestion).
  - Lọc sách theo danh mục (Văn học, Kinh tế, Kỹ năng, Thiếu nhi...).
- **Chi tiết sản phẩm:**
  - Thông tin chi tiết, giá cả, tồn kho.
  - Hệ thống Đánh giá (Review) và Xếp hạng (Rating) từ người dùng.
  - Gợi ý sách cùng thể loại.
- **Giỏ hàng & Voucher:**
  - Quản lý giỏ hàng linh hoạt (Zustand).
  - Áp dụng mã giảm giá (Voucher) ngay tại giỏ hàng với thông tin giảm giá hiển thị trực quan.
- **Thanh toán (Checkout):**
  - Tích hợp thông tin giao hàng, ghi chú.
  - Tự động kế thừa Voucher đã áp dụng.
  - Phương thức thanh toán đa dạng: COD (Tiền mặt) và Chuyển khoản (VietQR).
- **Kệ sách & Tương tác:**
  - **Reading List:** Phân loại sách theo trạng thái (Muốn đọc, Đang đọc, Đã đọc).
  - **Wishlist:** Danh sách sách yêu thích.
  - **Minigame:** Trò chơi Ghép hình (Puzzle) giúp giải trí và nhận Voucher tự động vào ví.
- **Blog:** Xem các bài viết review, tin tức sách với giao diện hiện đại.

### 3.2. Nhóm chức năng Quản trị (Admin)
- **Bảng điều khiển (Dashboard):**
  - Tổng quan doanh thu theo thời gian.
  - Thống kê số lượng đơn hàng, người dùng mới.
  - Biểu đồ tăng trưởng trực quan.
- **Quản lý Sách:** 
  - CRUD (Thêm, Sửa, Xóa mềm) sách.
  - Quản lý ảnh bìa qua Supabase Storage.
- **Quản lý Danh mục:** Tổ chức hệ thống phân loại sách.
- **Quản lý Đơn hàng:** Xem chi tiết đơn hàng, cập nhật trạng thái xử lý (Đang xử lý, Đang giao, Đã giao, Đã hủy).
- **Quản lý Voucher:**
  - Tạo mã giảm giá (phần trăm hoặc số tiền cố định).
  - Mã miễn phí vận chuyển (Freeship).
  - Thiết lập đơn hàng tối thiểu, mức giảm tối đa, số lượt dùng và ngày hết hạn.
- **Quản lý Blog:** Soạn thảo bài viết với trình soạn thảo giàu tính năng.
- **Quản lý Người dùng:** Giám sát thông tin và quyền hạn các tài khoản trong hệ thống.

### 3.3. Nhóm chức năng Marketing
- **Flash Sale:** Tạo các chiến dịch giảm giá sâu theo khung giờ, có đồng hồ đếm ngược (Countdown Timer) tạo hiệu ứng thúc đẩy mua hàng.
- **Hệ thống Voucher thông minh:** Phân loại mã chung cho toàn sàn và mã cá nhân dành riêng cho người dùng thắng minigame.

---

## 🛠️ 4. Kiến trúc Kỹ thuật (Tech Stack)

### Frontend
- **Framework:** Next.js 15 (App Router) - Sử dụng Turbopack cho tốc độ phát triển cực nhanh.
- **Ngôn ngữ:** TypeScript (Type-safety tuyệt đối).
- **UI & Styling:** Tailwind CSS + Shadcn/UI + Framer Motion.
- **State Management:** Zustand (Giỏ hàng và trạng thái cục bộ).

### Backend & DevOps
- **BaaS (Backend as a Service):** Supabase.
- **Database:**Supabase, PostgreSQL với hệ thống 18+ migrations xử lý logic phức tạp.
- **Authentication:** Supabase Auth (Email/Password).
- **Storage:** Supabase Storage (Lưu trữ ảnh bìa sách, avatar).
- **Bảo mật:** 
  - Row Level Security (RLS).
  - PostgreSQL Functions (SECURITY DEFINER) bảo vệ logic nhạy cảm.
- **Containerization:** Docker & Docker Compose (Tối ưu hóa môi trường nhất quán).
- **Optimization:** Multi-stage Build + Next.js Standalone Mode (Giảm 80% dung lượng Image).
- **Deployment:** Vercel (Tối ưu hóa CI/CD, Suspense rendering).

---

## ⚙️ 5. Hướng dẫn Cài đặt

### Cách 1: Chạy trực tiếp trên máy (Yêu cầu Node.js >= 20)

1. **Clone dự án:**
   ```bash
   git clone [URL_REPOSITORY]
   cd 2212484_MXT_WebsiteCaNhan1
   ```
2. **Cài đặt thư viện:**
   ```bash
   npm install
   ```
3. **Biến môi trường (`.env.local`):**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. **Khởi chạy:**
   ```bash
   npm run dev
   ```

### Cách 2: Chạy bằng Docker (Khuyên dùng cho Deployment)

Dự án đã được tích hợp sẵn Docker giúp bạn khởi chạy nhanh chóng mà không cần cài đặt Node.js trên máy.

1. **Chuẩn bị file `.env.local`**: Đảm bảo bạn đã cấu hình các biến Supabase như ở Cách 1.
2. **Khởi chạy bằng Docker Compose**:
   ```bash
   docker-compose up --build -d
   ```
3. **Truy cập**: Ứng dụng sẽ chạy tại `http://localhost:3000`.

**Lưu ý về Docker:**
- Image được tối ưu hóa bằng **Multi-stage build** và chế độ **Standalone** của Next.js để có dung lượng nhỏ nhất.
- Docker sẽ tự động đọc các biến môi trường từ file `.env.local`.

---

## 📄 6. Thông tin Tác giả
- **Tác giả:** Mai Xuân Trưởng
- **MSSV:** 2212484
- **Đồ án:** Công nghệ mới trong phát triển phần mềm
- **Giảng viên hướng dẫn:** Nguyễn Trọng Hiếu
- **Trường:** Khoa Công nghệ thông tin - Trường Đại Học Đà Lạt

---
*Dự án được thực hiện với mục tiêu áp dụng các công nghệ mới nhất trong hệ sinh thái JavaScript/TypeScript để giải quyết bài toán thương mại điện tử thực tế.*

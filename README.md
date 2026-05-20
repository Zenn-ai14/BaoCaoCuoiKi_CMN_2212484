# 📚 BookShop - Hệ sinh thái Thương mại Điện tử Sách Toàn diện

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 📖 1. Tổng quan Dự án
**BookShop** là một ứng dụng web thương mại điện tử chuyên biệt cho việc mua bán sách, được xây dựng với kiến trúc hiện đại, tập trung vào trải nghiệm người dùng mượt mà và khả năng quản lý mạnh mẽ. Dự án hướng đến việc cung cấp một nền tảng mua sắm hiện đại có phân tách rõ vai trò người dùng và quản trị viên, tích hợp đầy đủ từ khâu duyệt sách, quản lý kệ sách đến thanh toán.

## 🎯 2. Mục tiêu dự án
- Xây dựng một website có giao diện thân thiện, dễ mở rộng.
- Hỗ trợ đầy đủ luồng người dùng từ duyệt sách đến mua hàng.
- Cung cấp khu vực quản trị (Admin) để vận hành nội dung và đơn hàng chuyên nghiệp.
- Áp dụng mô hình phân quyền rõ ràng giữa khách, người dùng đã đăng nhập và quản trị viên.
- Tối ưu hóa hiệu suất với Next.js 15 và Turbopack.

---

## ✨ 3. Phân tích Chức năng Chi tiết

### 3.1. Nhóm chức năng Công khai & Xác thực
- **Trang chủ:** Hiển thị Hero Carousel, sách mới nổi bật và các chiến dịch Flash Sale.
- **Tìm kiếm & Lọc:** Tìm kiếm sách theo tên, tác giả hoặc thể loại (hỗ trợ tìm kiếm không dấu).
- **Xác thực (Auth):** Đăng ký, đăng nhập an toàn qua Supabase Auth.
- **Middleware/Proxy:** Tự động bảo vệ các tuyến đường nhạy cảm và quản lý session.

### 3.2. Nhóm chức năng Người dùng (Customer)
- **Chi tiết sách:** Xem thông tin, đánh giá, rating và sách cùng thể loại.
- **Giỏ hàng (Cart):** Thêm/xóa/cập nhật sản phẩm, tự động lưu trạng thái (Zustand + LocalStorage).
- **Kệ sách (Reading List):** Quản lý trạng thái đọc cá nhân (Muốn đọc, Đang đọc, Đã đọc).
- **Yêu thích (Wishlist):** Lưu trữ các sách quan tâm.
- **Thanh toán (Checkout):** Xác nhận đơn hàng, áp dụng Voucher và chọn phương thức thanh toán (COD/Bank).
- **Quản lý Đơn hàng:** Theo dõi lịch sử và trạng thái đơn hàng.
- **Hồ sơ (Profile):** Cập nhật thông tin cá nhân và quản lý voucher đã nhận.

### 3.3. Nhóm chức năng Quản trị (Admin)
- **Dashboard:** Thống kê doanh thu, đơn hàng và người dùng mới.
- **Quản lý Sách & Danh mục:** CRUD (Thêm, Sửa, Xóa) sách và các thể loại sách.
- **Quản lý Đơn hàng:** Cập nhật trạng thái xử lý đơn hàng từ khách hàng.
- **Quản lý Người dùng:** Giám sát danh sách tài khoản hệ thống.
- **Quản lý Blog:** Soạn thảo và đăng tải các bài viết review sách.

### 3.4. Nhóm chức năng Marketing & Tương tác
- **Flash Sale:** Hệ thống giảm giá theo thời gian thực với đồng hồ đếm ngược.
- **Minigame:** Trò chơi ghép hình giúp người dùng nhận Voucher giảm giá tự động.

---

## 🛠️ 4. Kiến trúc Kỹ thuật & Tech Stack

### Frontend & UI
- **Framework:** Next.js 15 (App Router, Server Actions).
- **Styling:** Tailwind CSS + Shadcn/UI (Base-Nova style).
- **Animations:** Framer Motion & Lucide Icons.
- **State Management:** Zustand (Cart Store).
- **Form:** React Hook Form + Zod.

### Backend & Database
- **BaaS:** Supabase (Postgres, Auth, Storage).
- **Database Schema:**
  - `books`, `categories`, `users`
  - `orders`, `order_items`
  - `wishlist`, `reading_status`
  - `campaigns`, `vouchers`, `posts` (Blog)

---

## 📁 5. Cấu trúc Thư mục Chính
- `src/app`: Chứa toàn bộ các trang (Routes) và layouts.
- `src/components`: Các UI components (Admin, Books, Common, UI).
- `src/lib/actions`: Server Actions xử lý logic nghiệp vụ phía máy chủ.
- `src/lib/supabase`: Cấu hình kết nối và Middleware.
- `src/lib/store`: Quản lý trạng thái client (Zustand).
- `src/types`: Định nghĩa các interface TypeScript.
- `supabase/migrations`: Các tệp SQL khởi tạo cấu trúc database.

---

## ⚙️ 6. Hướng dẫn Cài đặt & Triển khai

### 1. Cài đặt Cục bộ (Local Setup)
1. **Clone repository:**
   ```bash
   git clone [URL_CUA_BAN]
   cd 2212484_MXT_WebsiteCaNhan1
   ```
2. **Cài đặt dependencies:**
   ```bash
   npm install
   ```
3. **Cấu hình file `.env.local`:**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
   SUPABASE_SERVICE_ROLE_KEY=your_admin_key
   ```
4. **Chạy ứng dụng:**
   ```bash
   npm run dev
   ```

### 2. Triển khai lên Vercel
- Kết nối GitHub repository với Vercel.
- Cấu hình các biến môi trường tương tự như `.env.local`.
- Vercel sẽ tự động nhận diện và deploy ứng dụng.

---

## 📄 7. Thông tin Tác giả & Giấy phép
- **Tác giả:** Mai Xuân Trưởng
- **MSSV:** 2212484
- **Đồ án:** Công nghệ mới trong phát triển phần mềm

---
*Cập nhật lần cuối: 20/05/2026*

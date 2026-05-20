# README1 - Dự án Website Cá Nhân/Bán Sách

## 1. Tổng quan

Dự án được xây dựng bằng **Next.js**, hướng đến một website hiện đại có phân tách rõ vai trò người dùng và quản trị viên. Hệ thống tích hợp giao diện người dùng, quản lý dữ liệu sách, xác thực tài khoản và xử lý luồng mua hàng.

Kiến trúc thư mục cho thấy dự án chia thành các nhóm chức năng chính như:
- **Public/Auth**: trang công khai và đăng nhập/đăng ký.
- **Customer**: trải nghiệm người dùng (giỏ hàng, yêu thích, hồ sơ, đơn hàng, thanh toán).
- **Admin**: quản trị sách, danh mục, đơn hàng, người dùng.

## 2. Mục tiêu dự án

- Xây dựng một website có giao diện thân thiện, dễ mở rộng.
- Hỗ trợ đầy đủ luồng người dùng từ duyệt sách đến mua hàng.
- Cung cấp khu vực quản trị để vận hành nội dung và đơn hàng.
- Áp dụng mô hình phân quyền rõ ràng giữa khách, người dùng đã đăng nhập và quản trị viên.
- Tạo nền tảng thực hành/triển khai cho đồ án môn học với công nghệ web hiện đại.

## 3. Phân tích chức năng dự án

### 3.1. Nhóm chức năng công khai và xác thực
- Hiển thị trang chủ và thông tin cơ bản cho khách truy cập.
- Đăng ký tài khoản và đăng nhập.
- Xử lý callback xác thực (sau khi xác minh hoặc đăng nhập qua provider nếu có).

### 3.2. Nhóm chức năng người dùng (Customer)
- **Xem sách**: duyệt danh sách, xem chi tiết sách.
- **Giỏ hàng (Cart)**: thêm/xóa/cập nhật sản phẩm.
- **Yêu thích (Wishlist)**: lưu các sách quan tâm.
- **Thanh toán (Checkout)**: xác nhận đơn và tiến hành đặt hàng.
- **Đơn hàng (Orders)**: theo dõi trạng thái lịch sử mua hàng.
- **Hồ sơ (Profile)**: quản lý thông tin cá nhân.

### 3.3. Nhóm chức năng quản trị (Admin)
- **Quản lý sách**: thêm, sửa, xóa, cập nhật thông tin sách.
- **Quản lý danh mục (Categories)**: tổ chức dữ liệu theo nhóm.
- **Quản lý đơn hàng**: theo dõi và cập nhật trạng thái xử lý.
- **Quản lý người dùng**: xem và quản trị tài khoản hệ thống.

### 3.4. Nhóm chức năng kỹ thuật/hỗ trợ
- Tích hợp trạng thái ứng dụng (store), thư viện UI component và tiện ích dùng chung.
- Kết nối dịch vụ dữ liệu/xác thực (Supabase).
- Tổ chức API/actions phục vụ thao tác phía client và server.

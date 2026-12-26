# Bản vá theo dõi máy gửi sửa bên ngoài

Bản vá bổ sung vào dự án TT Mobile Manager hiện có (mã nguồn bạn gửi, V9.3.2). Không tạo ứng dụng mới và không thay đổi cấu trúc IndexedDB.

## File cần cập nhật
Chép các file trong thư mục `Tran-Than-Mobile-Manager-main` vào đúng thư mục gốc tương ứng trên GitHub và ghi đè `index.html`, `sw.js`; thêm mới `external-repair.js`.

## Chức năng
- Có mục “Theo dõi máy gửi sửa bên ngoài” trong màn hình Sửa chữa.
- Tạo hồ sơ máy gửi sửa: tên máy, khách hàng, số điện thoại, nơi gửi sửa, lỗi, ngày gửi, chi phí, ghi chú.
- Theo dõi các trạng thái: Chờ gửi sửa, Đã gửi sửa, Đang sửa, Đã sửa xong, Đã nhận lại máy, Không sửa được - đã trả máy.
- Lưu ngày nhận lại máy, xem lịch sử thay đổi trạng thái và tìm kiếm hồ sơ.
- Dữ liệu lưu trong store `repairs` hiện có với dấu nhận diện `kind=outsourced`; không tạo/xóa store, không xóa dữ liệu sửa chữa hiện tại.

## Cách cập nhật GitHub
1. Giữ nguyên toàn bộ dự án đang có.
2. Chép 2 file cập nhật và 1 file mới theo đúng tên.
3. Commit và push.
4. Mở lại ứng dụng hoặc tải lại trang. Nếu trình duyệt giữ cache cũ, đóng/mở lại ứng dụng sau khi service worker cập nhật.

## Lưu ý
Đây là bản vá dành cho mã nguồn V9.3.2 bạn vừa tải lên. Nếu GitHub hiện đã có các thay đổi mới hơn, hãy đối chiếu trước khi ghi đè `index.html` và `sw.js`; không thay thế các file khác.

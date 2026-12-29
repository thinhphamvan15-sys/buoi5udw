# Letters Social Mini

Trang cá nhân và bảng tin lớp học xây dựng với React và Vite. Có thể đăng bài
(tối đa 280 ký tự), tìm kiếm theo tên hoặc nội dung, thích/bỏ thích, và ẩn/hiện
bài viết. Tài khoản được lưu trong SQLite; bài viết vẫn được lưu trong trình
duyệt theo từng tài khoản.

## Chạy trên máy

Yêu cầu Node.js 22.13 trở lên. Cài dependencies rồi chạy frontend và API cùng
lúc:

```sh
npm install
npm run dev
```

Mở địa chỉ Vite được in ra trong terminal. API dùng SQLite tại
`server/data/auth.sqlite`; thư mục này không được commit. Mật khẩu được băm bằng
scrypt, còn phiên đăng nhập dùng cookie `HttpOnly`. Không dùng chung mật khẩu
thật cho môi trường demo này.

Để chạy bản build bằng Node:

```sh
npm run build
npm start
```

GitHub Pages chỉ phục vụ tệp tĩnh nên không chạy được API đăng nhập. Để bật xác
thực khi triển khai, hãy host bản build và Node server cùng origin trên dịch vụ
hỗ trợ Node.js, bật HTTPS và dùng ổ đĩa bền vững cho SQLite.

## Deploy bản demo trên Render Free

Repo có `render.yaml` để triển khai frontend và API cùng origin trên Render Free.
SQLite nằm trên filesystem tạm; tài khoản có thể mất khi service ngủ, khởi động
lại hoặc deploy lại. Chỉ dùng để demo, không lưu dữ liệu quan trọng.

1. Mở [Render](https://render.com/) và đăng nhập bằng GitHub.
2. Chọn **New → Blueprint**, kết nối repo `thinhphamvan15-sys/buoi5udw`.
3. Kiểm tra cấu hình Free rồi chọn **Apply** để tạo web service.
4. Sau khi deploy thành công, mở URL `onrender.com` của service và đăng ký tài
   khoản tại đó.

GitHub Pages vẫn chỉ là bản frontend tĩnh; API đăng nhập không hoạt động ở đó.
Hãy dùng URL Render để sử dụng đầy đủ ứng dụng.
Để giữ tài khoản bền vững cần chuyển sang plan có persistent disk.

## Đưa lên GitHub Pages

Workflow tại `.github/workflows/deploy.yml` tự kiểm tra và triển khai trang web
mỗi khi có commit mới được đẩy lên nhánh `main`.

1. Tạo một repository trên GitHub và đẩy mã nguồn lên nhánh `main`.
2. Trong repository, mở **Settings → Pages** và chọn **GitHub Actions** tại
   phần **Build and deployment → Source**.
3. Mở tab **Actions**, chờ workflow **Deploy to GitHub Pages** chạy thành công.
4. Địa chỉ trang web sẽ hiện trong **Settings → Pages** và trong kết quả workflow.

Vite tự đặt đường dẫn tài nguyên theo tên repository khi chạy trên GitHub Actions,
nên trang hoạt động tại địa chỉ project Pages dạng
`https://<username>.github.io/<repository>/`.

Chạy kiểm tra trước khi đẩy mã nguồn:

```sh
npm run lint
npm test
npm run build
```

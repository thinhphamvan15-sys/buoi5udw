# Letters Social Mini

Bảng tin lớp học xây dựng với React và Vite. Gồm năm bài viết mẫu, nút Thích,
và thao tác ẩn/hiện bảng tin.

## Chạy trên máy

```sh
npm install
npm run dev
```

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
npm run build
```

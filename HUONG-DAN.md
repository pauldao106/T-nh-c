# Tủ Nhạc: hướng dẫn cài lên iPhone

Tủ Nhạc là một web app. Bạn mở nó bằng Safari rồi thêm ra màn hình chính. Sau đó nó có biểu tượng riêng và mở toàn màn hình như app bình thường.

Muốn cài được, app phải nằm trên một trang web có https. Cách miễn phí và dễ nhất là GitHub Pages. Làm một lần là xong.

## Phần 1. Chuẩn bị file

1. Lưu file tu-nhac.zip vào ứng dụng Tệp.
2. Bấm vào file zip. iPhone sẽ giải nén ra thư mục tu-nhac.
3. Trong thư mục có 9 file: index.html, app.js, style.css, sw.js, manifest.webmanifest, icon-192.png, icon-512.png, apple-touch-icon.png và file hướng dẫn này.

## Phần 2. Đưa app lên GitHub Pages (làm bằng Safari trên iPhone)

1. Vào github.com, tạo tài khoản và đăng nhập.
2. Trong Safari, bấm nút aA trên thanh địa chỉ, chọn "Yêu cầu trang web cho máy tính". Giao diện máy tính có đủ nút tải file lên.
3. Bấm dấu + ở góc trên, chọn New repository.
4. Repository name: gõ tu-nhac. Chọn Public. Bấm Create repository.
5. Bấm vào dòng "uploading an existing file".
6. Bấm "choose your files", vào thư mục tu-nhac trong Tệp, bấm Chọn, chọn cả 8 file (không cần file hướng dẫn), bấm Mở.
7. Chờ tải xong, kéo xuống bấm Commit changes.
8. Bấm tab Settings của repo, chọn Pages ở cột bên trái.
9. Ở mục Branch, chọn main, để thư mục là / (root), bấm Save.
10. Chờ khoảng 1 đến 3 phút rồi tải lại trang. Trên cùng sẽ hiện địa chỉ dạng:
    https://ten-tai-khoan.github.io/tu-nhac/

Nếu có máy tính, bạn làm các bước 3 đến 10 trên máy tính sẽ nhanh hơn. Chỉ cần kéo 8 file vào trang tải lên.

Repo để Public nhưng trên đó chỉ có code. Nhạc của bạn không nằm trên GitHub. Không nên chia sẻ đường link cho người khác.

## Phần 3. Cài app lên màn hình chính

1. Mở đường link ở bước 10 bằng Safari (không dùng Chrome).
2. Bấm nút Chia sẻ (ô vuông có mũi tên đi lên).
3. Kéo xuống, chọn "Thêm vào MH chính", rồi bấm Thêm.
4. Trên màn hình chính sẽ có biểu tượng Tủ Nhạc.

Từ giờ luôn mở app bằng biểu tượng này. Nhạc thêm trong Safari và nhạc thêm trong app ở màn hình chính là hai kho riêng, không thấy nhau.

## Phần 4. Thêm nhạc vào app

1. Mở Tủ Nhạc từ màn hình chính.
2. Bấm dấu + ở góc trên bên phải.
3. Ứng dụng Tệp hiện ra. Vào thư mục chứa nhạc.
4. Bấm Chọn, chạm vào các bài muốn thêm, rồi bấm Mở.
5. Chờ app chép xong. Thư viện lớn có thể mất vài phút.

Nhạc được chép vào bộ nhớ riêng của app. Lần sau mở app là nghe được ngay, không cần mạng, không cần chọn lại file.

## Lưu ý về lưu trữ

- Sau khi thêm xong, có thể xóa file gốc trong Tệp để đỡ tốn bộ nhớ. Nhưng nên giữ một bản sao ở máy tính hoặc iCloud để phòng khi phải thêm lại.
- Nhạc trong app sẽ mất nếu bạn xóa biểu tượng Tủ Nhạc khỏi màn hình chính, hoặc vào Cài đặt > Safari để xóa dữ liệu trang web.
- Thêm nhạc lần đầu cần mạng để tải app. Sau đó app chạy được khi không có mạng.

## Các chức năng

- Phát, dừng, bài trước, bài sau, kéo thanh thời gian.
- Tự chuyển bài khi hết bài.
- Trộn bài, lặp lại cả danh sách, lặp lại một bài.
- Hàng chờ: Phát tiếp theo, Thêm vào hàng chờ, bỏ bài khỏi hàng chờ.
- Playlist: tạo, đổi tên, thêm bài, sắp xếp, xóa.
- Bài hát đã thích, Nghe gần đây, xem theo Album và Nghệ sĩ.
- Tìm kiếm không cần gõ dấu.
- Hẹn giờ tắt nhạc.
- Điều khiển ở màn hình khóa.
- Nhớ bài đang nghe khi mở lại app.
- Sửa tên bài, ca sĩ, album. Xóa bài khỏi app.

## Khi sửa code

Nếu sau này thay đổi code, đổi dòng `const CACHE = 'tunhac-v2'` trong sw.js thành v3, v4... để iPhone tải bản mới.

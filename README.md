# Tiệm Cầm Đồ Tà Vật

Game kinh dị 3D chạy trên trình duyệt, phỏng theo truyện cùng tên. Đã chơi được: tiệm Tà Tự Hào, màn 1 (dây chuyền xương người), màn 2 (tiền ngậm miệng người chết) và màn 3 (Bão Tài Phật Mẫu).

Mô tả đầy đủ: [mo-ta-game.md](mo-ta-game.md). Ảnh các cảnh: `docs/anh/`.

## Chạy

Cần Node.js 24 trở lên.

```powershell
npm install
npm run dev
```

Mở địa chỉ hiện ra (thường là http://localhost:5173). Bản để đưa lên web: `npm run build`, kết quả nằm trong `dist/`; thử bằng `npm run preview`.

Kiểm tra: `npm test` và `npm run typecheck`. Thêm `?debug` vào địa chỉ để xem số khung hình.

## Phím mặc định

| Phím | Việc |
|---|---|
| W A S D, Shift | Đi, chạy |
| ← → | Xoay camera |
| E | Tương tác, chọn, thắp đèn, thả hoặc bế gà |
| Q | Âm Nhãn (tốn 2 pháp lực mỗi giây) |
| Tab | Sổ tay, nhận diện |
| J | Quất roi liễu (đánh thường) |
| K, I | Dùng bùa, đổi loại bùa |
| 1 2 3 | Tà vật đang mang |
| 4 5 6 | Vật phẩm |
| Z X C | Gọi nhân viên (Hổ Tử theo về sau vụ 2) |
| Space | Né |
| F | Thu phục, ném gạo nếp trong nghi thức, cắn đầu lưỡi khi bị mê |
| R | Khóa hoặc thả mục tiêu |
| M (ở tiệm) | Bản đồ |
| Esc | Tạm dừng |

Đổi được trong Cài đặt. Phím nhận theo vị trí trên bàn phím nên không phải tắt Unikey.

## Bản lưu

Lưu trong trình duyệt, tự động sau mỗi thay đổi. Xóa dữ liệu trình duyệt là mất; xuất tệp lưu trong Cài đặt để cất.

## Hiệu năng đã đo

Bản build, 1920×1080, Edge chạy ẩn cửa sổ, đang trong trận:

| Card | Hình ảnh | Màn 1 | Màn 2 | Màn 3 |
|---|---|---|---|---|
| Radeon RX 560X | Cao | 60 (giới hạn màn hình) | 60 | 60 |
| Radeon Vega 8 (tích hợp) | Cao | 24 | 21 (đường làng 18) | 25 |
| Radeon Vega 8 (tích hợp) | Thấp (vẽ ở 85% độ phân giải) | 60 | 60 | 45 |

`dist/` nặng 2,8 MB, trong đó hình khuôn mặt khoảng 2,2 MB.

## Nguồn khuôn mặt

Mọi khuôn mặt trích từ [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (giấy phép MIT, xem `public/nhan-vat/LICENSE.txt`). Giữ tệp giấy phép này khi phát hành game.

Hổ Tử, dân làng, lão Triệu, Ngạ Quỷ và bốn người ở nhà họ Tô đang dùng chung mẫu mặt nam với Lục Phi, đổi màu da, đốm, tóc, mũ, râu, kính. Phật Mẫu dùng mẫu mặt của Tạ Dao.

## Giá trị tạm, chờ đối chiếu với truyện

Cốt truyện màn 2 và 3 lấy từ phụ đề tập 1 của [danh sách truyện đọc trên YouTube](https://youtube.com/playlist?list=PLdcSm6G08DYnxdZHMS35cZptJkKCmCJg6), chương 8–28; lời thoại và manh mối viết lại, không chép. Từ chương 29 trở đi chưa đọc nội dung, mới có tên chương. Các phần sau là số tôi đặt để chơi cân bằng, không phải số trong truyện:

- Giá mua vật phẩm (`src/data/items.ts`), giá bán dây chuyền xương 3.000 và tỉ lệ chuộc lại (`src/data/relics.ts`).
- Tiền công của Tạ Dao, Hổ Tử và Tô Lập Quốc và mức thưởng khi chơi lại (`src/data/cases.ts`).
- Tên hệ, chỉ số, đòn đánh của Quỷ Đa Ảnh, Ngạ Quỷ và Phật Mẫu (`src/data/enemies.ts`), nghi thức tách bóng ba đèn, thời gian phơi nắng.
- Đường tuần của dân làng thôn Hoàng Giác, thể lực và cách đỡ đòn của Hổ Tử.
- Màn 3: thời gian bị mê, giá của máu đầu lưỡi, nhịp phun nọc, thời gian gà mổ vỡ tượng, tác dụng của Da rắn mẹ. Truyện chỉ gọi con này là rắn; xếp nó vào hệ Trùng cổ (để nến trắng khắc được) là chủ ý của game.
- Cấp cần và món mấu chốt của màn 4–20 (`src/data/cases.ts`).

## Chưa có trong bản này

Màn 4–20, các nhân viên sau Hổ Tử, Quỷ Thị, chuỗi cấp tà vật, bùa lôi.

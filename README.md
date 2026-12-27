# Tiệm Cầm Đồ Tà Vật

Game kinh dị 3D chạy trên trình duyệt, phỏng theo truyện cùng tên. Bản này là **giai đoạn 1**: tiệm Tà Tự Hào và màn 1 (dây chuyền xương người).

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
| E | Tương tác, chọn, thắp đèn |
| Q | Âm Nhãn (tốn 2 pháp lực mỗi giây) |
| Tab | Sổ tay, nhận diện |
| J | Quất roi liễu (đánh thường) |
| K, I | Dùng bùa, đổi loại bùa |
| 1 2 3 | Tà vật đang mang |
| 4 5 6 | Vật phẩm |
| Space | Né |
| F | Thu phục, ném gạo nếp trong nghi thức |
| R | Khóa hoặc thả mục tiêu |
| M (ở tiệm) | Bản đồ |
| Esc | Tạm dừng |

Đổi được trong Cài đặt. Phím nhận theo vị trí trên bàn phím nên không phải tắt Unikey.

## Bản lưu

Lưu trong trình duyệt, tự động sau mỗi thay đổi. Xóa dữ liệu trình duyệt là mất; xuất tệp lưu trong Cài đặt để cất.

## Hiệu năng đã đo

Bản build, 1920×1080, Edge chạy ẩn cửa sổ, đang trong trận:

| Card | Hình ảnh | Khung hình/giây |
|---|---|---|
| Radeon RX 560X | Cao | 60 (giới hạn màn hình) |
| Radeon Vega 8 (tích hợp) | Cao | 24 |
| Radeon Vega 8 (tích hợp) | Thấp (vẽ ở 85% độ phân giải) | 60 |

`dist/` nặng 2,8 MB, trong đó hình khuôn mặt khoảng 2,2 MB.

## Nguồn khuôn mặt

Mặt Lục Phi, Tạ Dao và Quỷ Đa Ảnh trích từ [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) (giấy phép MIT, xem `public/nhan-vat/LICENSE.txt`). Giữ tệp giấy phép này khi phát hành game.

## Giá trị tạm, chờ đối chiếu với truyện

Trang đọc truyện chặn truy cập tự động nên mới đọc được chương 1 và tên các chương 1–400. Các phần sau là số tôi đặt để chơi cân bằng, không phải số trong truyện:

- Giá mua vật phẩm (`src/data/items.ts`), giá bán dây chuyền xương 3.000 và tỉ lệ chuộc lại (`src/data/relics.ts`).
- Tiền công của Tạ Dao và mức thưởng khi chơi lại (`src/data/cases.ts`).
- Tên hệ, chỉ số, đòn đánh của Quỷ Đa Ảnh (`src/data/enemies.ts`) và nghi thức tách bóng ba đèn.
- Cấp cần và món mấu chốt của màn 2–20 (`src/data/cases.ts`).

## Chưa có trong bản này

Màn 2–20, nhân viên, Quỷ Thị, chuỗi cấp tà vật, bùa lôi.

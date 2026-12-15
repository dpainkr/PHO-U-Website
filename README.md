# PHO U SEONGSU — website

Trang giới thiệu nhà hàng PHO U (Seongsu, Seoul). Đây là bản mobile: một trang cuộn dọc liên tục gồm 11 phần.

## Chạy thử trên máy

```bash
npm install
npm run dev      # mở http://localhost:4321
npm run build    # tạo bản hoàn chỉnh trong thư mục dist/
```

## Sửa nội dung

| Muốn đổi | Sửa file |
|---|---|
| Chữ trên trang | `src/data/content.json` |
| Link Instagram, Naver Map | `src/data/site.json` |
| Ảnh | Thay file cùng tên trong `src/assets/landing/` (ảnh được tự động nén và tạo nhiều kích thước) |
| Font, màu, khoảng trắng giữa các trang | Biến ở đầu `src/styles/global.css` |
| Hiệu ứng chuyển động | `src/scripts/motion.ts` |

## Font

Font trong thiết kế Canva là font trả phí, nên trang đang dùng font miễn phí thay thế (`src/styles/fonts.css`):

| Trong thiết kế | Đang dùng |
|---|---|
| Holiday | Allison |
| Times New Roman | font của máy, hoặc Tinos |
| Helvetica Now | Helvetica Neue, hoặc Inter Tight |
| TT Firs Neue | Outfit |
| TT Interphases | Inter |

Muốn dùng lại font gốc thì thêm file font có giấy phép rồi đổi các biến `--f-*` trong file CSS.

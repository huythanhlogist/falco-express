# Falco Express Logistics — Website

Website chính thức của **Falco Express Logistics**, xây dựng bằng Next.js 16
(App Router, TypeScript, Tailwind CSS).

## Yêu cầu hệ thống

- Node.js 18.18+ (khuyến nghị 20 LTS trở lên)
- npm 10+

## Chạy dự án ở local

```bash
npm install
npm run dev
```

Mở http://localhost:3000

## Cấu trúc thư mục

```
src/
  app/                 Các trang (App Router): /, /gioi-thieu, /dich-vu,
                       /tra-cuu-van-don, /lien-he, /api/contact
                       /admin/*             Trang quản trị (đăng nhập bắt buộc)
                       /api/admin/*         API cho trang quản trị
  components/          Header, Footer, Hero, các section UI dùng chung
    admin/             UI riêng cho trang quản trị (nav, bảng đơn, sửa SEO)
  lib/
    constants.ts       Thông tin công ty, chi nhánh, dịch vụ (chỉnh nội dung ở đây)
    db.ts              Kết nối MySQL — nguồn dữ liệu chính cho đơn hàng + admin
    kango.ts           Gọi API tracking chính thức của Kango
    sheets.ts          Ghi mirror sang Google Sheet (chỉ để tải Excel, không đọc lại)
    auth.ts            Đăng nhập admin: hash mật khẩu, ký/xác thực session
    seo.ts             Đọc override title/description từ bảng seo_settings
  proxy.ts             Middleware: chặn /admin/* và /api/admin/* khi chưa đăng nhập
public/
  falco-logo.png       Logo chính thức
scripts/
  import-kango-orders.ts   Nhập đơn hàng mới từ file Excel Kango vào MySQL (+ mirror Sheet)
```

### Chỉnh nội dung nhanh

- Thông tin liên hệ, hotline, chi nhánh, danh sách dịch vụ: sửa trong
  [`src/lib/constants.ts`](src/lib/constants.ts).
- Dữ liệu tra cứu vận đơn: mã Falco + AWB lấy từ **MySQL**, trạng thái/hành
  trình thật lấy **trực tiếp từ API Kango** mỗi lần khách tra cứu — xem mục
  "Tra cứu vận đơn: MySQL + API Kango" bên dưới.
- Quản lý đơn hàng, trạng thái thanh toán, SEO từng trang: đăng nhập
  `/admin` — xem mục "Trang quản trị (admin)" bên dưới.

## Form liên hệ (gửi email)

API `/api/contact` dùng `nodemailer` để gửi email khi có khách điền form.
Nếu chưa cấu hình biến môi trường SMTP, hệ thống vẫn nhận request thành công
nhưng chỉ ghi log ra console (không gửi được email) — xem
[`.env.example`](.env.example).

Copy `.env.example` thành `.env.local` và điền thông tin SMTP thật:

```bash
cp .env.example .env.local
```

```
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=info@falcoexpress.com
SMTP_PASS=mat-khau-email
CONTACT_TO_EMAIL=info@falcoexpress.com
```

> Hostinger cung cấp SMTP cho email theo tên miền trong hPanel → Email
> Accounts. Dùng đúng host/port của Hostinger cho tên miền của bạn.

## Tra cứu vận đơn: MySQL + API Kango

Kiến trúc hiện tại:

1. **MySQL** (`orders`, `order_parcels`) lưu **Mã Falco ↔ AWB** — nguồn
   dữ liệu chính, web đọc trực tiếp từ đây.
2. Khi khách tra cứu, `/api/tracking` lấy AWB từ MySQL rồi gọi **thẳng API
   tracking chính thức của Kango** (`src/lib/kango.ts`) để lấy hành trình,
   trạng thái và link tra cứu hãng last-mile **thật 100%** — không còn
   suy đoán hãng vận chuyển như trước.
3. **Google Sheet chỉ còn là bản mirror**: script nhập liệu vẫn ghi thêm
   vào Sheet sau khi ghi MySQL, để bạn tải file Excel tổng hợp khi cần —
   **web không đọc lại Sheet nữa**.

### 1. Lấy API key Kango

Đăng nhập kango-post.com → phần thông tin tài khoản → copy API key.

### 2. Tạo MySQL trên Hostinger

hPanel → Website → Cơ sở dữ liệu → tạo 1 database + user mới (khuyến nghị
tạo user riêng cho web, không dùng chung với user khác). Sau đó chạy 1 lần
để tạo bảng:

```bash
npx tsx -e "
import { config } from 'dotenv'; config({ path: '.env.local' });
import mysql from 'mysql2/promise';
const conn = await mysql.createConnection({
  host: process.env.DB_HOST, port: Number(process.env.DB_PORT),
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
await conn.query(\`CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY, falco_code VARCHAR(20) UNIQUE NOT NULL,
  awb VARCHAR(20) NOT NULL, recipient_name VARCHAR(255), recipient_phone VARCHAR(50),
  service VARCHAR(100), destination VARCHAR(255), received_date DATE,
  payment_status ENUM('unpaid','paid') NOT NULL DEFAULT 'unpaid',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)\`);
await conn.query(\`CREATE TABLE IF NOT EXISTS order_parcels (
  id INT AUTO_INCREMENT PRIMARY KEY, order_id INT NOT NULL, hawb VARCHAR(20),
  tracking_code VARCHAR(50) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE)\`);
console.log('done'); await conn.end();
"
```

### 3. Cấu hình biến môi trường

```
KANGO_API_KEY=<api key từ kango-post.com>
KANGO_API_URL=https://kango-post.com/api/get-tracking

DB_HOST=localhost   # dùng "localhost" khi app chạy trên cùng server Hostinger với MySQL
DB_PORT=3306
DB_USER=<user MySQL>
DB_PASSWORD=<mật khẩu MySQL>
DB_NAME=<tên database>
```

> Nếu kết nối MySQL từ máy ngoài Hostinger (vd để chạy `npm run import:kango`
> từ máy cá nhân), cần dùng hostname/IP ở hPanel → Cơ sở dữ liệu → MySQL từ
> xa và thêm IP máy đó vào danh sách cho phép — xem `DB_HOST` tương ứng.

### 4. Nhập đơn hàng mới từ file Excel Kango ("ListShipment") xuất định kỳ

Mỗi khi có file mới từ Kango, chạy:

```bash
npm run import:kango -- /duong/dan/ListShipment.xlsx
```

Script tự động: đọc file theo đúng cấu trúc cột thật của Kango (AWB,
TRACKING NUMBER, SERVICE, DATE, CONTACT, CITY, COUNTRY, TELEPHONE — xem vị
trí cột trong `COL` ở đầu file
[`scripts/import-kango-orders.ts`](scripts/import-kango-orders.ts)), gộp
các dòng kiện cùng một bill (dòng kiện sau để trống ô AWB), bỏ qua AWB đã
có sẵn trong MySQL (khử trùng lặp do file Kango xuất theo tháng), sinh Mã
Falco mới cho bill chưa có, ghi vào **MySQL** rồi mirror sang **Google
Sheet**. Nếu Kango đổi cấu trúc cột, chỉ cần sửa lại các số trong object
`COL`.

## Trang quản trị (admin)

Truy cập `https://falcoexpress.com/admin` (chuyển hướng tới `/admin/login`
nếu chưa đăng nhập). Gồm:

- **Đơn hàng** (`/admin/orders`): danh sách toàn bộ đơn từ MySQL (sắp xếp
  theo ngày nhận, mới nhất trước), lọc theo tháng và theo **trạng thái thu
  tiền** (`unpaid` Chưa thu / `collected_by_staff` Thu hộ / `paid` Đã thu —
  chỉ đánh dấu thủ công, không có cổng thanh toán), tìm theo mã Falco/AWB/
  tên/SĐT. Mỗi đơn có thể **sửa** (mọi trường + danh sách mã tracking) hoặc
  **xoá** trực tiếp trên trang.
- **Kế toán** (`/admin/ke-toan`): tổng kết Thu/Chi/Lãi-lỗ theo tuần hiện tại
  và theo tháng (có bộ lọc tháng) — Thu gộp cả "Đã thu" và "Thu hộ", Chi gồm
  cột `cost` của từng đơn cộng bảng chi phí phát sinh chung. Danh sách đơn
  cho nhập tay **Thu** (`orders.amount`) và **Chi** (`orders.cost`) từng đơn,
  tự tính Lãi/lỗ mỗi dòng, lọc theo trạng thái thu. Bảng **Chi phí phát
  sinh** (bảng `expenses`) nhập tay chi phí chung, sửa/xoá được từng dòng.
  Mỗi lần sửa Thu/Chi/trạng thái thu, admin **ghi ngay** (đồng bộ, trong
  cùng request PATCH — không phải job nền) sang tab **"Kế toán"** trong
  CÙNG file Google Sheet đang dùng cho tab "Orders" (`src/lib/sheets.ts` →
  `upsertAccountingRow`, tự tạo tab + tiêu đề nếu chưa có). Ghi theo kiểu
  **upsert theo mã Falco** (tìm đúng dòng để cập nhật, không append trùng)
  vì Thu/Chi có thể sửa nhiều lần — khác `appendOrders` chỉ ghi 1 lần lúc
  nhập đơn mới.
- **Upload tài liệu** (`/admin/upload`): nhân viên tự upload file Excel
  "ListShipment" Kango xuất ra ngay trên web (không cần chạy CLI nữa). Bill
  mới được thêm vào (khử trùng theo AWB); bill AWB đã có sẵn được **cập nhật
  khi file mới có giá trị khác** — vừa điền vào chỗ đang trống (vd mã
  tracking chưa có ở lần trước), vừa cập nhật khi thông tin thực sự thay đổi
  (vd đổi tên/SĐT) — ô nào file mới để trống thì giữ nguyên dữ liệu cũ, không
  xoá mất. Logic đọc/gộp/merge dùng chung với `scripts/import-kango-orders.ts`
  qua `src/lib/kango-import.ts`. Có bảng **lịch sử upload** (bảng
  `upload_history`) hiện 20 lần gần nhất — chỉ lưu kết quả xử lý (ai upload,
  file gì, số bill mới/cập nhật/không đổi, lỗi), KHÔNG lưu nội dung file gốc
  để tránh phình dung lượng DB.
- **SEO** (`/admin/seo`): sửa tiêu đề (title) và mô tả (description) cho
  từng trang công khai. Để trống ô nào thì trang đó dùng nội dung mặc định
  có sẵn trong code. Lưu vào bảng `seo_settings`, các trang công khai đọc
  lại sau tối đa 5 phút (`revalidate = 300`).
- **Search Console** (`/admin/search-console`): khung hiển thị báo cáo —
  hiện là placeholder, sẽ có số liệu thật khi làm Giai đoạn 3 (kết nối
  Google Search Console).
- **Nhân viên** (`/admin/staff`): mỗi tài khoản có `role` là `owner` (chủ
  tài khoản) hoặc `staff` (nhân viên). Nhân viên có toàn quyền xem/sửa mọi
  mục trên — chỉ riêng việc **tạo hoặc xoá tài khoản khác** là giới hạn cho
  `owner` (cả UI lẫn API `/api/admin/staff` đều kiểm tra `role` từ JWT
  session, không chỉ ẩn nút trên giao diện).

### Cài app quản trị lên iPhone (PWA — không qua App Store)

`/admin/*` là 1 PWA riêng (manifest `public/admin-manifest.json`, khai báo
qua `src/app/admin/layout.tsx`) — không phải app native, nhưng cài được lên
màn hình chính iPhone và chạy toàn màn hình như app thật:

1. Mở Safari (bắt buộc Safari, Chrome trên iOS không hỗ trợ) →
   `https://falcoexpress.com/admin/login`.
2. Bấm nút Chia sẻ → **"Thêm vào MH chính"**.

Vì đây chính là trang quản trị đang chạy (gọi thẳng API/DB sống), mọi thay
đổi dữ liệu hiện ngay lập tức, không có bản sao/cache riêng nào có thể lệch.
Cập nhật code = redeploy như bình thường, không cần bản cập nhật app riêng.

### Thiết lập lần đầu

1. **Tạo bảng** (1 lần, chạy trên MySQL đã cấu hình ở `DB_*`):

   ```bash
   npx tsx -e "
   import { config } from 'dotenv'; config({ path: '.env.local' });
   import mysql from 'mysql2/promise';
   const conn = await mysql.createConnection({
     host: process.env.DB_HOST, port: Number(process.env.DB_PORT),
     user: process.env.DB_USER, password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   await conn.query(\`CREATE TABLE IF NOT EXISTS admin_users (
     id INT AUTO_INCREMENT PRIMARY KEY, email VARCHAR(255) UNIQUE NOT NULL,
     password_hash VARCHAR(255) NOT NULL,
     role ENUM('owner','staff') NOT NULL DEFAULT 'staff',
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)\`);
   await conn.query(\`CREATE TABLE IF NOT EXISTS seo_settings (
     page_path VARCHAR(255) PRIMARY KEY, meta_title VARCHAR(255),
     meta_description VARCHAR(500),
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)\`);
   await conn.query(\`ALTER TABLE orders MODIFY COLUMN payment_status
     ENUM('unpaid','collected_by_staff','paid') NOT NULL DEFAULT 'unpaid'\`);
   await conn.query(\`ALTER TABLE orders ADD COLUMN IF NOT EXISTS amount DECIMAL(12,2) NULL\`);
   await conn.query(\`ALTER TABLE orders ADD COLUMN IF NOT EXISTS cost DECIMAL(12,2) NULL\`);
   await conn.query(\`CREATE TABLE IF NOT EXISTS expenses (
     id INT AUTO_INCREMENT PRIMARY KEY, description VARCHAR(500) NOT NULL,
     amount DECIMAL(12,2) NOT NULL, expense_date DATETIME NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)\`);
   await conn.query(\`CREATE TABLE IF NOT EXISTS upload_history (
     id INT AUTO_INCREMENT PRIMARY KEY, file_name VARCHAR(255) NOT NULL,
     uploaded_by VARCHAR(255) NOT NULL, total_bills INT NOT NULL DEFAULT 0,
     inserted INT NOT NULL DEFAULT 0, updated INT NOT NULL DEFAULT 0,
     unchanged INT NOT NULL DEFAULT 0, errors TEXT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)\`);
   console.log('done'); await conn.end();
   "
   ```

   (Script này dùng cú pháp `-e` với top-level `await` — nếu gặp lỗi
   "Top-level await is currently not supported", lưu thành file `.ts` tạm
   trong thư mục dự án rồi chạy `npx tsx <file>.ts`, xem cách làm tương tự
   trong lịch sử phát triển dự án.)

2. **Đặt `ADMIN_SESSION_SECRET`** trong `.env.local` (và trong Environment
   variables trên hPanel) — chuỗi ngẫu nhiên dùng để ký cookie đăng nhập:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Tạo tài khoản admin đầu tiên** (đổi email/mật khẩu theo ý bạn):

   ```bash
   npx tsx -e "
   import { config } from 'dotenv'; config({ path: '.env.local' });
   import mysql from 'mysql2/promise';
   import bcrypt from 'bcryptjs';
   const conn = await mysql.createConnection({
     host: process.env.DB_HOST, port: Number(process.env.DB_PORT),
     user: process.env.DB_USER, password: process.env.DB_PASSWORD,
     database: process.env.DB_NAME,
   });
   const hash = await bcrypt.hash('MAT_KHAU_MOI', 12);
   await conn.query(
     \"INSERT INTO admin_users (email, password_hash, role) VALUES (?, ?, 'owner') ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)\",
     ['ban@falcoexpress.com', hash]
   );
   console.log('done'); await conn.end();
   "
   ```

   Tài khoản đầu tiên nên là `owner` (như trên) — đây là tài khoản duy nhất
   có thể tạo/xoá các tài khoản nhân viên khác trong `/admin/staff` sau này.

Middleware xác thực nằm ở [`src/proxy.ts`](src/proxy.ts) (Next.js 16 đổi
tên quy ước từ `middleware.ts` sang `proxy.ts`), chặn toàn bộ `/admin/*` và
`/api/admin/*` trừ trang đăng nhập, dựa trên cookie session đã ký (JWT,
thư viện `jose`) — đổi `ADMIN_SESSION_SECRET` sẽ đăng xuất mọi phiên đang
mở.

## Tài khoản CTV (cộng tác viên)

Khu vực riêng `/ctv` cho cộng tác viên — tách biệt hoàn toàn khỏi `/admin`
(cookie/secret ký session riêng, xem [`src/lib/ctv-auth.ts`](src/lib/ctv-auth.ts)),
cũng được [`src/proxy.ts`](src/proxy.ts) chặn `/ctv/*` và `/api/ctv/*` trừ
trang đăng nhập. CTV không tự đăng ký — chỉ admin tạo tài khoản ở
`/admin/ctv`.

1. **Tạo bảng** (1 lần):
   ```bash
   npx tsx scripts/setup-ctv-tables.ts
   ```
2. **Đặt `CTV_SESSION_SECRET`** trong `.env.local` (và Environment variables
   trên hPanel) — PHẢI khác `ADMIN_SESSION_SECRET`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Vào `/admin/ctv` (đăng nhập admin trước) để tạo tài khoản CTV đầu tiên.
4. **Mở rộng bảng `orders`** cho đơn do CTV tạo (giai đoạn 2, 1 lần):
   ```bash
   npx tsx scripts/alter-orders-for-ctv.ts
   ```
   Thêm các cột `weight_kg`, `source` ('staff'/'ctv'), `ctv_id`,
   `review_status` ('auto_approved'/'pending'/'approved'/'rejected'),
   `reviewed_by`, `reviewed_at`, và thêm `'collected_by_ctv'` vào enum
   `payment_status`. Đơn cũ giữ nguyên `source='staff'`,
   `review_status='auto_approved'` theo giá trị mặc định — không ảnh hưởng
   dữ liệu/luồng hiện có. Đơn CTV tạo ở `/ctv/tao-don` ở trạng thái
   "chờ duyệt" cho tới khi 1 nhân viên admin duyệt/từ chối ở `/admin/orders`
   (tab "Của CTV").

5. **Bảng nội dung CTV** (hướng dẫn sử dụng + nhóm/kênh, giai đoạn 3) đã
   được thêm vào cùng `scripts/setup-ctv-tables.ts` ở bước 1 — chạy lại lệnh
   đó (an toàn, dùng `IF NOT EXISTS`) nếu bảng `ctv_users` đã tạo từ trước
   giai đoạn 3. Quản lý nội dung ở `/admin/ctv` (2 khối bên dưới danh sách
   CTV); CTV xem tại `/ctv/huong-dan` và `/ctv/kenh`. Bảng giá/chính sách CTV
   (`/ctv/bao-gia`, `/ctv/chinh-sach`) đọc thẳng cùng dữ liệu với
   `/admin/bao-gia` — không có bản sao riêng, chỉ khác chân trang liên hệ
   (mặc định theo hồ sơ CTV, sửa được ở `/ctv/tai-khoan`).

6. **Bảng hoa hồng/công nợ** (`ctv_payouts`, `ctv_remittances`, giai đoạn 4)
   cũng nằm trong cùng `scripts/setup-ctv-tables.ts` — chạy lại lệnh ở bước 1
   nếu cần. Hoa hồng (gốc + giới thiệu 1 cấp) tính ĐỘNG từ `orders` mỗi lần
   xem, không lưu sổ — chỉ phần đã trả thật mới ghi cố định vào
   `ctv_payouts` (xem ghi chú trong `src/lib/db.ts` hàm
   `getCtvCommissionSummary`). Quản lý ở `/admin/ctv-cong-no`; CTV xem tổng
   quan của mình ở `/ctv/thong-ke`.

7. **Dashboard "Hiệu quả"** (`/admin/ctv-hieu-qua`, giai đoạn 5) — tổng số
   CTV, doanh thu tháng này/tháng trước, số đơn CTV chờ duyệt, top 5 CTV
   theo doanh thu. Chỉ đọc dữ liệu tính động từ `orders`/`ctv_users`, không
   có bảng mới.

Toàn bộ 5 giai đoạn của tính năng CTV (tài khoản, đơn hàng + duyệt, bảng
giá/chính sách/nội dung, hoa hồng/công nợ, hiệu quả) đã hoàn thành theo
plan trong lịch sử phát triển (`.claude/plans`).

## Tạo bill (khởi tạo shipment gửi lên Kango)

`/admin/kango-bills` — form nhập tay theo đúng schema API
`POST https://kango-post.com/api/create-bill` của Kango (người nhận, kiện
hàng, invoice). Lưu dưới dạng **nháp** trước — sửa/xoá thoải mái, có ô
"Chọn người nhận cũ" để điền nhanh lại thông tin khách đã gửi trước đó
(gộp theo số điện thoại). **Không tự động gửi gì lên Kango** — chỉ khi bấm
nút "Duyệt & Gửi Kango" trên trang chi tiết bill mới thật sự gọi API tạo
vận đơn (hành động không hoàn tác được). Bill vẫn sửa/xoá được sau khi đã
gửi — không tự đồng bộ ngược lại Kango, nếu cần sửa dữ liệu đã gửi thì sửa
thẳng trên web Kango rồi cập nhật lại ở đây cho khớp.

Dùng CHUNG `KANGO_API_KEY` với tính năng tra cứu vận đơn ở trên (đã xác
nhận là 1 api-key cấp theo tài khoản Kango cho mọi endpoint, không phải
key riêng). Chỉ cần thêm:

```bash
npx tsx scripts/setup-kango-bills-table.ts
```

và đặt thêm biến môi trường (trong `.env.local` và Environment variables
trên hPanel):

```
KANGO_CREATE_BILL_API_URL=https://kango-post.com/api/create-bill
```

### Tạo bill từ agent ngoài (không qua trình duyệt)

`POST /api/admin/kango-bills` chấp nhận thêm 1 cách xác thực khác ngoài
phiên đăng nhập admin: header `x-agent-api-key` khớp biến môi trường
`AGENT_API_KEY` (xem `src/proxy.ts` + hàm `isValidAgentKey` trong
`src/app/api/admin/kango-bills/route.ts`). Agent gọi thẳng route này bằng
`fetch`/`curl`, không cần Chrome/trình duyệt gì cả — nhưng **chỉ tạo được
bill ở trạng thái nháp**, route gửi thật lên Kango
(`/api/admin/kango-bills/[id]/send`) KHÔNG nhận key này, vẫn bắt buộc
đăng nhập admin thật để bấm "Duyệt & Gửi Kango" — agent không tự gửi được.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" # tạo AGENT_API_KEY

curl -X POST https://falcoexpress.com/api/admin/kango-bills \
  -H "Content-Type: application/json" \
  -H "x-agent-api-key: <AGENT_API_KEY>" \
  -d '{
    "receiverCompanyName": "...", "receiverContactName": "...",
    "receiverTelephone": "...", "receiverCountry": "...",
    "receiverStateName": "...", "receiverCity": "...",
    "receiverPostalCode": "...", "receiverAddress1": "...",
    "shipmentService": "AIR-AU", "shipmentBranch": "HCM",
    "shipmentGoodsName": "...", "shipmentValue": 100,
    "packages": [{"packageQuantity":1,"packageType":0,"packageLength":1,"packageWidth":1,"packageHeight":1,"packageWeight":1}]
  }'
```

### Ảnh kiện & webhook n8n

- **Bảng MySQL mới** `kango_bill_images` (lưu ảnh kiện hàng đã đóng dạng `LONGBLOB`, gắn `bill_id` với `ON DELETE CASCADE`, tối đa 6 ảnh/bill, JPEG/PNG/WebP ≤ 5 MB/ảnh). Chạy 1 lần:

  ```bash
  npx tsx scripts/setup-kango-bill-images-table.ts
  ```

- **Cột ghi chú cho khách** `kango_bills.customer_note` (`TEXT NULL`, tối đa 500 ký tự, chỉ lưu nội bộ và in lên mặt bill — không gửi lên Kango). Chạy 1 lần: `npx tsx scripts/alter-kango-bills-add-customer-note.ts`.

- **API ảnh kiện & mặt bill** (xác thực bằng phiên admin hoặc `x-agent-api-key`, riêng `DELETE` chỉ phiên admin):
  - `POST /api/admin/kango-bills/[id]/images` (multipart field `images`) — tải ảnh kiện lên, trả `{ images: [{ id, filename, mime_type, url }] }`.
  - `GET /api/admin/kango-bills/[id]/images` — danh sách ảnh của bill.
  - `GET /api/admin/kango-bills/images/[imageId]` — trả binary ảnh đúng `Content-Type`.
  - `DELETE /api/admin/kango-bills/images/[imageId]` — xoá ảnh (chỉ phiên admin).
  - `GET /api/admin/kango-bills/[id]/face` — xuất ảnh PNG mặt bill (`next/og`, `Cache-Control: no-store`).

- **Biến môi trường mới** (trong `.env.local` và Environment variables trên hPanel) — để trống thì không gọi n8n:

  ```
  N8N_BILL_SENT_WEBHOOK_URL=https://n8n.falcoexpress.com/webhook/kango/bill-sent
  ```

- **Payload webhook**: ngay sau khi `POST /api/admin/kango-bills/[id]/send` gửi Kango thành công và đánh dấu `sent`, server `POST` JSON tới `N8N_BILL_SENT_WEBHOOK_URL` kèm header `x-agent-api-key: <AGENT_API_KEY>` (n8n kiểm tra bằng credential "Falco Agent Key"; workflow "Kango 7 - bill da gui -> Zalo kho") (timeout 5 giây; nếu lỗi chỉ ghi `console.error`, không làm hỏng phản hồi gửi bill):

  ```json
  {
    "event": "kango_bill_sent",
    "billId": 123,
    "kangoBillId": "KB123456",
    "hawbs": ["HAWB001", "HAWB002"],
    "receiverName": "Nguyen Van A",
    "sentBy": "admin@falcoexpress.com"
  }
  ```

## Nhập đơn cho AI tạo bill

`/admin/ai-nhap-don` — nhân viên dán ghi chú đơn hàng (tên/SĐT/địa chỉ
khách, mô tả hàng...) + tải ảnh (kiện hàng, địa chỉ viết tay, CCCD...) lên,
lưu thẳng vào MySQL (bảng `ai_intake_orders` + `ai_intake_images`, ảnh lưu
dạng `LONGBLOB`). Mỗi lần bấm "Tải lên đơn này" tạo **1 đơn riêng**, nên tạo
liên tiếp 5-10 đơn vẫn không bị lẫn ảnh/ghi chú đơn này sang đơn khác.

Khi đã gom đủ đơn, nhắn trực tiếp cho Claude trong phiên chat
**"xử lý lô đơn mới"** — Claude tự đọc các đơn `status = 'pending'`, trích
xuất thông tin, tạo bill nháp qua `/admin/kango-bills` (đúng luồng ở trên —
vẫn cần bấm "Duyệt & Gửi Kango" thủ công mới gửi thật), rồi đánh dấu các đơn
đã đọc là `processed` để lần sau không đọc lại. Đây **không** phải một quy
trình tự động chạy nền — chỉ xảy ra khi được yêu cầu trong chat, và bước AI
xử lý không phát sinh phí riêng ngoài gói chat đang dùng.

Ban đầu định lưu ảnh trên Google Drive qua service account có sẵn (đỡ phải
tạo bảng DB mới), nhưng thử nghiệm thực tế cho thấy **service account
không có storage quota trên Drive cá nhân** — Google chặn với lỗi "Service
Accounts do not have storage quota", chỉ hoạt động được với Shared Drive
(cần Google Workspace trả phí) hoặc OAuth uỷ quyền phức tạp, không khả thi
với Gmail cá nhân. Nên chuyển hẳn sang lưu trong MySQL — không cần bước
Google Cloud/Drive nào, chỉ cần chạy:

```bash
npx tsx scripts/setup-ai-intake-tables.ts
```

## Tạo DBN (báo giá cước gửi khách)

`/admin/dbn` — thay cho việc gõ tay báo giá vào file Excel mẫu ("DBN"),
nhân viên: (1) tìm và chọn 1+ đơn có sẵn trong hệ thống (tự điền tên khách +
cân nặng + điểm đến) và/hoặc bấm "+ Thêm dòng trống" để tự gõ tay đơn chưa
có trong hệ thống — 2 cách trộn lẫn tự do trong cùng 1 DBN; (2) nhập tay các
ô hệ thống không có sẵn (cân thực nếu thiếu, đơn giá/kg, phụ phí); (3) bấm
"Tạo DBN" rồi "Tải ảnh gửi khách" để xuất ảnh PNG gửi khách qua Zalo/tin
nhắn. Đơn **dưới 21kg tự ẩn ô đơn giá/kg** (giá cố định theo chính sách
Falco) — Thành tiền nhập tay thẳng; đơn **từ 21kg** nhập đơn giá/kg thì
Thành tiền tự tính (cân × đơn giá + phụ phí).

Tên file ảnh tải về theo đúng quy ước cũ: `DBN - <mã DBN> - <tên khách>.png`.
Chỉ lưu **10 bản DBN gần nhất kèm ảnh** trong MySQL (bảng `dbn_quotes`, ảnh
`LONGBLOB`) để xem/tải lại nhanh — tạo DBN thứ 11 thì bản cũ nhất tự xoá
hẳn (không phải nơi lưu trữ lâu dài, dùng Excel/Drive riêng nếu cần lưu vĩnh
viễn). Cần chạy 1 lần:

```bash
npx tsx scripts/setup-dbn-tables.ts
```

## Nhập CHI từ hoá đơn Kango (DBN — debit note)

Trên `/admin/ke-toan`, mục "Nhập CHI từ hoá đơn Kango (DBN)" cho phép upload
trực tiếp file Excel "Debit note" Kango/KOKO gửi (chọn/kéo được nhiều file 1
lúc) thay vì gõ tay từng ô CHI. Mỗi file = 1 hoá đơn, có nhiều dòng AWB + số
tiền (`TOTAL PRICE`) + ghi chú (`DESCRIPTION OF GOODS`) — khớp theo AWB
("BILL NO") với đơn có sẵn (`findOrderByAwb`), điền vào cột `orders.cost`.

Luồng 2 bước: chọn file → xem trước (không ghi gì, chỉ tính toán khớp/không
khớp) → bấm "Xác nhận ghi CHI" mới ghi thật. AWB không tìm thấy được báo rõ,
không bỏ qua âm thầm. Mỗi lần ghi tự lưu vào "Lịch sử chỉnh sửa đơn" sẵn có
(hoàn tác được như sửa tay).

**Idempotent theo số hoá đơn**: cột `orders.chi_source_invoice` đánh dấu CHI
hiện tại của đơn đến từ hoá đơn DBN nào. Upload lại đúng hoá đơn đó (Kango
gửi bản bổ sung) sẽ ghi đè an toàn; nếu đơn đã có CHI từ hoá đơn khác hoặc
nhập tay từ trước (không rõ nguồn) thì đánh dấu "Cần xem lại" — phải tick
"Ghi đè" mới ghi, không tự động ghi đè âm thầm. Sửa CHI bằng tay ở Kế toán/
Đơn hàng sẽ tự xoá tag này (không còn coi là "đến từ hoá đơn X" nữa). Cần
chạy 1 lần:

```bash
npx tsx scripts/alter-orders-add-chi-source-invoice.ts
```

## Tạo DBN từ nhiều đơn đã chọn

Ở trang Đơn hàng, tick nhiều đơn (lựa chọn được giữ qua phân trang/đổi bộ lọc
trong cùng tab trình duyệt) rồi bấm "Tạo DBN (N)": các đơn được chuyển (qua
sessionStorage, `src/lib/quote-handoff.ts`) sang tab "Tạo DBN" (`DbnForm`) và
điền sẵn thành các dòng (tên người nhận, ngày đơn, điểm đến, cân nặng), gộp
với nháp đang gõ dở (bỏ trùng theo đơn). Nhập giá rồi tạo ảnh gửi khách. Ô "Ghi
Thành tiền vào cột Thu" (mặc định bật) ghi số tiền từng dòng vào
`orders.amount` qua `PATCH /api/admin/orders/[id]` nên có lịch sử sửa đơn và
hoàn tác được.

## Cột "Ngày thu" ở Kế toán

`orders.collected_date` (DATE, NULL) = ngày thu tiền khách của đơn. Tự điền
(hôm nay, giờ VN) khi trạng thái thu chuyển sang Thu hộ / Thu hộ (CTV) / Đã thu
mà chưa có ngày; chuyển về "Chưa thu" thì xoá; sửa tay được ở trang Kế toán.
Đơn cũ để trống. Tab "Kế toán" trên Google Sheet có thêm cột "Ngày thu" (sau
"Trạng thái thu").

Cần chạy 1 lần:

```bash
npx tsx scripts/alter-orders-add-collected-date.ts
npx tsx scripts/resync-accounting-sheet.ts           # chạy thử, chỉ in kế hoạch
npx tsx scripts/resync-accounting-sheet.ts --apply   # ghi lại tab Kế toán theo header mới (có sao lưu)
```

## Cache trạng thái vận chuyển (cron mỗi giờ)

Trang tra cứu công khai và cột "Vận chuyển" ở admin đọc trạng thái từ bảng
`order_tracking_cache` thay vì gọi Kango mỗi lượt (Kango có lúc treo 20s+).
Mỗi giờ 1 lần, cron gọi Kango cho các đơn **trong 30 ngày gần nhất chưa
giao/hoàn** rồi ghi vào bảng; đơn đã giao/hoàn không bị gọi lại. Đơn chưa có
cache (mới tạo) vẫn tra được — trang tra cứu gọi live rồi tự ghi cache.

Trạng thái (`mapKangoStatus` trong `src/lib/shipment-status.ts`) theo các mốc: Đã nhận →
Đã xuất (sau hải quan Việt Nam, từ lúc bay) → Đang thông quan → Đã thông quan → Đang giao → Đã giao (+ Hoàn trả).
Kango không có mã trạng thái chuẩn (`status_class` hay lỗi thời, sự kiện là câu tự do của hãng
chặng cuối) nên mốc được suy từ TOÀN BỘ lịch sử sự kiện (mốc xa nhất đã đạt); sau khi đã
thông quan, sự kiện mới hơn không thuộc nhóm bay/hải quan được coi là đã nối last mile. Đơn gửi
nhiều phần chỉ tính "Đã giao" khi không còn phần nào đang bay/thông quan. Đổi logic xong chạy
`npx tsx scripts/recompute-shipment-status.ts --apply` để tính lại từ payload đã lưu (không gọi
Kango); lần đầu cần `npx tsx scripts/alter-tracking-cache-statuses.ts` mở rộng ENUM. Text gốc luôn lưu ở `current_status`.

Cần chạy 1 lần để tạo bảng:

```bash
npx tsx scripts/setup-tracking-cache-table.ts
```

Biến môi trường `CRON_SECRET` (chuỗi ngẫu nhiên dài, chỉ đặt trên server, đừng
commit): bảo vệ route `POST /api/cron/refresh-tracking`. Đặt lịch trong hPanel
→ Nâng cao → Công việc định kỳ, chọn "Tùy chỉnh", lịch 30 phút/lần (`0,30 * * * *`, từ 27/11/2026),
lệnh lấy secret từ file env của app lúc chạy nên không phải gõ secret vào cấu hình
cron (chế độ "Node.js" của hPanel không dùng được vì thư mục triển khai không có
`scripts/`):

```bash
curl -s -i -X POST -H "x-cron-secret: $(grep '^CRON_SECRET=' /home/<user>/domains/falcoexpress.com/hbuilds/config/.env | cut -d= -f2- | tr -d "\"'\r")" https://falcoexpress.com/api/cron/refresh-tracking
```

Mỗi 30 phút, đơn chưa giao có bản cache cũ hơn 25 phút được làm mới (`staleAfterMs` trong
`src/lib/tracking-cache.ts`; ~50 đơn/lượt, tuần tự ~6–7s/đơn, mất 5–6 phút; đơn đã giao/hoàn
không bị gọi lại). Đổi lịch cron thì đổi ngưỡng này theo (≈ 80% chu kỳ cron). Đơn ở chặng cuối
còn có "làn nhanh" mỗi 5 phút khi n8n hỏi tin Zalo (`src/lib/last-mile-fast-refresh.ts`).
Kango lỗi liên tiếp 5 lần thì lượt đó dừng, lượt sau thử lại. Xem kết quả: nút "Xem đầu ra"
của job (dòng `HTTP/2 202` là thành công, `401` là sai secret).

Route trả 202 ngay và chạy nền (tối đa ~20 phút, gọi tuần tự từng đơn). Thêm
`?wait=1` để chạy xong mới trả kết quả (dùng khi chạy tay/backfill lần đầu).

## Tracking chặng cuối DHL (cron mỗi giờ)

App "Admin Falco Express" trên developer.dhl.com (API: Shipment Tracking – Unified, prod-eu,
miễn phí 250 lượt/ngày, ~1 lượt/5s). Code: `src/lib/dhl-tracking.ts` (gọi API),
`src/lib/last-mile-sync.ts` (lấy mã DHL từ cache Kango → ghi bảng `order_last_mile_tracking`),
route `POST /api/cron/refresh-last-mile` (bảo vệ bằng `CRON_SECRET`, mặc định 10 lượt/phiên, trần 50).

1. Biến môi trường `DHL_API_KEY` = "API Key" trên trang app DHL (API Secret không dùng).
   Đặt ở `.env.local` và Hostinger → Redeploy.
2. Tạo bảng 1 lần (chạy lại an toàn): `npx tsx scripts/setup-last-mile-tracking-table.ts`.
3. Thử key: `npx tsx scripts/test-dhl-tracking.ts <mã_DHL>`.
4. hPanel → Công việc định kỳ, mỗi giờ (`15 * * * *`; 24 × 10 = 240 < 250 lượt/ngày):

```bash
curl -s -i -X POST -H "x-cron-secret: $(grep '^CRON_SECRET=' /home/<user>/domains/falcoexpress.com/hbuilds/config/.env | cut -d= -f2- | tr -d "\"'\r")" "https://falcoexpress.com/api/cron/refresh-last-mile?background=1"
```

`202` = đã chạy nền, `409` = lượt trước chưa xong, `401` = sai secret. Gặp 429 thì lượt đó dừng.

**Đơn FEB… (BayOnline)**: Bay không có hành trình chặng cuối, nên sự kiện DHL đã lưu được ghép vào hành trình
đơn FEB (`src/lib/feb-dhl.ts`, gọi trong `fetchTrackingFor`): trang tra cứu, chi tiết CTV, cột "Vận chuyển" và tin Zalo
đều thấy chặng cuối; DHL báo giao → trạng thái "Đã giao". Cron CHỈ tra DHL cho đơn FEB (đơn FL… đã có chặng cuối
qua Kango, nhanh hơn); mỗi mã tra lại tối thiểu 1 giờ/lần; có dữ liệu mới thì cache đơn đó được làm mới ngay.
Lịch đang chạy (hPanel, từ 03/12/2026): "Cứ mỗi 10 phút" với `?maxCalls=1&background=1` (144 lượt/ngày;
đừng để maxCalls=2 với lịch 10 phút → 288 lượt, vượt hạn mức). Lịch cũ "mỗi giờ × 10" ở bước 4 không còn dùng.

## Build production

```bash
npm run build
npm run start
```

`next.config.js` đã bật `output: "standalone"` — khi build xong, Next.js tạo
sẵn một server Node.js gọn nhẹ trong `.next/standalone`, phù hợp để chạy trên
Hostinger mà không cần cài lại `node_modules` đầy đủ trên server.

## Hướng dẫn deploy lên Hostinger (Node.js hosting)

1. **Kiểm tra gói hosting**: cần gói Hostinger có hỗ trợ **Node.js**
   (Business/Premium hosting hoặc VPS). Vào **hPanel → Website → Advanced →
   Node.js** để tạo ứng dụng Node.js mới.
2. **Tạo Node.js App** trong hPanel:
   - Chọn phiên bản Node.js 20.x
   - Application root: thư mục chứa mã nguồn (ví dụ `falcoexpress.com`)
   - Application startup file: `server.js` (xem file mẫu bên dưới) hoặc
     `node_modules/.bin/next start` tuỳ giao diện Hostinger hỗ trợ
3. **Đưa code lên server**: qua Git (khuyến nghị) hoặc File Manager/FTP:
   - Kết nối repo GitHub trong hPanel (Git) rồi deploy, hoặc
   - `git clone` thủ công qua SSH nếu gói hỗ trợ SSH
4. **Cài dependencies & build** (qua terminal SSH của Hostinger):
   ```bash
   npm install
   npm run build
   ```
5. **Cấu hình biến môi trường** trong hPanel → Node.js → Environment
   variables: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`,
   `CONTACT_TO_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`,
   `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`, `GOOGLE_SHEET_ID`,
   `GOOGLE_SHEET_RANGE`, `KANGO_API_KEY`, `KANGO_API_URL`, `DB_HOST`,
   `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (xem mục "Tra cứu vận đơn:
   MySQL + API Kango"), `ADMIN_SESSION_SECRET` (xem mục "Trang quản trị
   (admin)"), `CTV_SESSION_SECRET` (xem mục "Tài khoản CTV"),
   `KANGO_CREATE_BILL_API_URL`, `AGENT_API_KEY`, `N8N_BILL_SENT_WEBHOOK_URL`,
   `N8N_WEBHOOK_SECRET` (xem mục "Tạo bill"), `CRON_SECRET` (xem mục "Cache
   trạng thái vận chuyển").
6. **Khởi động ứng dụng**: dùng nút Restart trong hPanel Node.js, hoặc trỏ
   startup file tới `server.js` dưới đây nếu Hostinger yêu cầu một entry
   point cố định:

   ```js
   // server.js — dùng khi Hostinger yêu cầu một file khởi động cố định
   const { createServer } = require("http");
   const next = require("next");

   const app = next({ dev: false });
   const handle = app.getRequestHandler();
   const port = process.env.PORT || 3000;

   app.prepare().then(() => {
     createServer((req, res) => handle(req, res)).listen(port);
   });
   ```

7. **Gắn tên miền**: trỏ domain/subdomain trong hPanel tới ứng dụng Node.js
   vừa tạo, bật SSL miễn phí (Let's Encrypt) trong hPanel → SSL.

## Đưa code lên GitHub

```bash
git init
git add .
git commit -m "Initial commit: Falco Express website"
git branch -M main
git remote add origin <URL_REPO_GITHUB_CUA_BAN>
git push -u origin main
```

## SEO

- `src/app/sitemap.ts` và `src/app/robots.ts` tự sinh `/sitemap.xml` và
  `/robots.txt`. Cập nhật domain thật trong hai file này và trong
  `metadataBase` tại `src/app/layout.tsx` khi có tên miền chính thức.

## MCP cho Claude Duet (kiểm tra hằng ngày + sửa nhanh)

Endpoint `POST /api/mcp` (Streamable HTTP, stateless). Code ở `src/lib/mcp/`, route `src/app/api/mcp/[[...path]]/route.ts`.

- **Xác thực:** `Authorization: Bearer <khóa>` hoặc khóa trong đường dẫn `/api/mcp/r/<khóa đọc>` (chỉ tool đọc), `/api/mcp/w/<khóa ghi>` (đọc + ghi).
- **Tool đọc (10):** `health_overview`, `check_site`, `check_db`, `check_tracking_cron`, `check_last_mile_cron`, `check_attention_orders`, `check_order_pipeline`, `check_notifications`, `check_kango_bills`, `check_ai_intake`. Không trả SĐT/địa chỉ/tên khách/giá.
- **Tool ghi (6, chỉ khi `FALCO_MCP_WRITE_ENABLED=1` và dùng khóa ghi):** `retry_tracking_refresh`, `trigger_tracking_cron`, `trigger_last_mile_cron`, `dismiss_alert`, `restore_alert`, `resend_notification`. Mọi tool ghi xác nhận 2 bước (lần 1 trả `confirm_token`, 10 phút, dùng 1 lần), ghi bảng `mcp_audit_log` (tự tạo lần đầu), tối đa 20 lần ghi/giờ.
- **Biến môi trường:** `FALCO_MCP_ENABLED` (đặt `0` = tắt hẳn, 503), `FALCO_MCP_READ_KEY`, `FALCO_MCP_WRITE_KEY` (khác nhau, mỗi khóa 64 hex), `FALCO_MCP_WRITE_ENABLED` (`1` mới bật tool ghi), `FALCO_MCP_ALLOW_PATH_KEY` (`0` = chỉ cho header), `FALCO_MCP_IP_ALLOWLIST` (CIDR/IP, trống = không giới hạn), `FALCO_MCP_SITE_URL` (mặc định https://falcoexpress.com), ngưỡng `MCP_T_*` (xem `src/lib/mcp/checks/*`).
- **Hoàn tác khẩn:** đặt `FALCO_MCP_ENABLED=0` (tắt tất cả) hoặc `FALCO_MCP_WRITE_ENABLED=0` (tắt ghi) rồi khởi động lại app.
- Prompt dán vào Duet: xem `falco-mcp/DUET-PROMPTS.md` trong thư mục Multi Agent.

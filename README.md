# E-commerce API

Backend API cho ứng dụng thương mại điện tử, xây dựng bằng NestJS và TypeScript. Dự án cung cấp các module xác thực, quản lý người dùng và phân quyền, danh mục sản phẩm, giỏ hàng, đơn hàng, thanh toán, đánh giá và giao tiếp thời gian thực.

## Mục lục

- [Tính năng](#tính-năng)
- [Công nghệ](#công-nghệ)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Yêu cầu môi trường](#yêu-cầu-môi-trường)
- [Cài đặt và chạy](#cài-đặt-và-chạy)
- [API và tài liệu Swagger](#api-và-tài-liệu-swagger)
- [WebSocket](#websocket)
- [Tác vụ nền](#tác-vụ-nền)
- [Kiểm tra và build](#kiểm-tra-và-build)
- [Tài liệu trong dự án](#tài-liệu-trong-dự-án)

## Tính năng

- **Tài khoản và xác thực:** đăng ký, đăng nhập, access token và refresh token, đăng nhập Google OAuth, OTP qua email, đặt lại mật khẩu, quản lý phiên đăng nhập theo thiết bị và xác thực hai yếu tố (2FA).
- **Phân quyền:** mô hình Role và Permission; các vai trò khởi tạo gồm `ADMIN`, `SELLER` và `CLIENT`. Permission được tạo từ các route của ứng dụng bằng script đồng bộ.
- **Hồ sơ người dùng:** xem và cập nhật hồ sơ, đổi mật khẩu; quản trị người dùng, vai trò và quyền.
- **Danh mục sản phẩm:** quản lý sản phẩm, SKU/biến thể, thương hiệu, danh mục và dữ liệu dịch thuật cho sản phẩm, thương hiệu, danh mục.
- **Giỏ hàng và tồn kho:** quản lý mặt hàng trong giỏ; kiểm tra tồn kho và shop trước khi tạo đơn.
- **Đơn hàng và thanh toán:** tạo đơn theo shop, lưu thông tin sản phẩm/SKU tại thời điểm mua, nhận thông báo thanh toán qua endpoint webhook và hủy đơn chưa thanh toán theo thời hạn.
- **Đánh giá:** tạo, cập nhật và xem đánh giá sản phẩm; schema cũng có các bảng liên quan đến media của đánh giá.
- **Media:** tải ảnh lên và cấp presigned URL cho việc tải lên S3; endpoint phục vụ file tĩnh cũng được cung cấp.
- **Đa ngôn ngữ:** hỗ trợ chọn ngôn ngữ qua query `?lang=...` hoặc header `Accept-Language`, ngôn ngữ dự phòng là `en`.
- **Hạ tầng ứng dụng:** PostgreSQL qua Prisma, Redis cho cache/queue/WebSocket adapter, giới hạn tần suất request, Helmet, logging bằng Pino và tài liệu OpenAPI.

## Công nghệ

- Node.js, TypeScript, NestJS 11
- PostgreSQL, Prisma ORM 6
- Zod và `nestjs-zod` cho kiểm tra dữ liệu và schema request/response
- Redis, BullMQ và Redlock
- Socket.IO và Redis adapter
- AWS S3 cho lưu trữ media
- Resend cho email; Google OAuth cho đăng nhập Google
- Swagger/OpenAPI, Helmet, `nestjs-i18n`, Pino

## Cấu trúc dự án

```text
src/
├── routes/          # Các module HTTP: auth, user, product, cart, order, ...
├── shared/          # Cấu hình, Prisma, dịch vụ dùng chung, guard, pipe, DTO, repository
├── websockets/      # Socket.IO gateways và Redis adapter
├── queues/          # BullMQ consumers
├── cronjobs/        # Tác vụ định kỳ
└── i18n/            # Tệp bản dịch
prisma/
├── schema.prisma    # Mô hình dữ liệu PostgreSQL
└── migrations/      # Lịch sử migration
initialScript/       # Script tạo dữ liệu ban đầu và đồng bộ permission
emails/              # Thành phần email React
docs/                # Tài liệu thiết kế và ghi chú kỹ thuật
```

## Yêu cầu môi trường

- Node.js và npm
- PostgreSQL
- Redis
- AWS S3 nếu sử dụng chức năng tải ảnh
- Resend nếu sử dụng các luồng gửi OTP/email
- Google OAuth credentials nếu bật đăng nhập Google

Ứng dụng đọc cấu hình từ file `.env` ở thư mục gốc. File này không được commit. Tạo file `.env` và điền các biến sau:

| Biến | Mục đích |
| --- | --- |
| `DATABASE_URL` | Connection string PostgreSQL dùng bởi Prisma |
| `PORT` | Cổng HTTP của API |
| `ACCESS_TOKEN_SECRET` | Khóa ký access token |
| `ACCESS_TOKEN_EXPIRES_IN` | Thời hạn access token, theo định dạng được thư viện `ms` hỗ trợ |
| `REFRESH_TOKEN_SECRET` | Khóa ký refresh token |
| `REFRESH_TOKEN_EXPIRES_IN` | Thời hạn refresh token |
| `PAYMENT_API_KEY` | Khóa xác thực endpoint nhận webhook thanh toán |
| `OTP_EXPIRES_IN` | Thời hạn OTP |
| `RESEND_API_KEY` | API key của Resend |
| `ADMIN_NAME` | Tên tài khoản admin tạo bởi script seed |
| `ADMIN_EMAIL` | Email tài khoản admin tạo bởi script seed |
| `ADMIN_PASSWORD` | Mật khẩu tài khoản admin tạo bởi script seed |
| `ADMIN_PHONE_NUMBER` | Số điện thoại tài khoản admin tạo bởi script seed |
| `GOOGLE_CLIENT_ID` | Client ID của Google OAuth |
| `GOOGLE_CLIENT_SECRET` | Client secret của Google OAuth |
| `GOOGLE_REDIRECT_URI` | Redirect URI khai báo với Google OAuth |
| `GOOGLE_CLIENT_REDIRECT_URI` | URL frontend nhận kết quả callback đăng nhập Google |
| `APP_NAME` | Tên ứng dụng dùng trong cấu hình dịch vụ |
| `PREFIX_STATIC_ENDPOINT` | Prefix endpoint file tĩnh được dùng bởi ứng dụng |
| `AWS_S3_REGION` | AWS region của bucket |
| `AWS_ACCESS_KEY` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `AWS_S3_BUCKET_NAME` | Tên S3 bucket |
| `REDIS_URL` | Connection URL của Redis; dùng cho cache, queue và WebSocket |

Các giá trị trong bảng chỉ mô tả mục đích; hãy dùng credentials và URL phù hợp với môi trường của bạn. `src/shared/config.ts` kiểm tra sự hiện diện của `.env` và validate các biến khi ứng dụng khởi động. Một số biến dùng cho tích hợp tùy chọn vẫn cần được khai báo trong file, dù có thể để trống nếu chưa cấu hình tích hợp đó.

## Cài đặt và chạy

1. Cài dependency theo lockfile:

   ```bash
   npm ci
   ```

2. Tạo `.env` theo bảng cấu hình ở trên, sau đó đảm bảo PostgreSQL và Redis có thể truy cập được.

3. Sinh Prisma Client và áp dụng các migration đã có vào database:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```

   Với môi trường phát triển khi cần tạo migration mới, tham khảo [docs/prisma-migrate.md](./docs/prisma-migrate.md).

4. Với database mới, tạo dữ liệu role và tài khoản admin ban đầu:

   ```bash
   npm run init-seed-data
   ```

   Script này chỉ seed khi bảng role chưa có dữ liệu; `ADMIN_*` trong `.env` được dùng để tạo admin.

5. Đồng bộ permission từ các route hiện có và cập nhật quyền của các role:

   ```bash
   npm run init-permissions
   ```

   Script này khởi chạy ứng dụng tạm thời trên cổng `3010` để đọc route, vì vậy cổng đó cần khả dụng. Chạy sau khi schema đã migrate và role ban đầu đã được tạo.

6. Chạy API ở chế độ phát triển:

   ```bash
   npm run start:dev
   ```

   Hoặc build và chạy bản production:

   ```bash
   npm run build
   npm run start:prod
   ```

## API và tài liệu Swagger

Swagger UI được phục vụ tại `http://localhost:<PORT>/api`. Tài liệu OpenAPI có cấu hình Bearer token và API key thanh toán. Các route được khai báo trực tiếp theo controller, không có global prefix trong `main.ts`.

Các nhóm endpoint chính:

| Nhóm | Prefix | Nội dung |
| --- | --- | --- |
| Xác thực | `/auth` | Đăng ký, OTP, đăng nhập, refresh/logout, Google OAuth, quên mật khẩu, 2FA |
| Hồ sơ và người dùng | `/profile`, `/users` | Hồ sơ cá nhân, đổi mật khẩu, quản trị user |
| Phân quyền | `/roles`, `/permissions` | Quản lý role và permission |
| Ngôn ngữ | `/languages` | Quản lý ngôn ngữ |
| Sản phẩm | `/products`, `/manage-product/products` | Xem sản phẩm và quản lý sản phẩm |
| Dịch thuật | `/product-translations`, `/categories`, `/category-translations`, `/brands`, `/brand-translations` | Quản lý danh mục, thương hiệu và bản dịch |
| Mua hàng | `/cart`, `/orders`, `/payment` | Giỏ hàng, đơn hàng và nhận webhook thanh toán (`POST /payment/receiver`) |
| Media và đánh giá | `/media`, `/reviews` | Tải ảnh, truy cập file tĩnh, presigned URL và đánh giá sản phẩm |

Phần lớn endpoint cần access token; một số endpoint công khai được đánh dấu trong controller. Endpoint nhận webhook thanh toán dùng API key riêng. Request/response được validate hoặc serialize theo DTO/Zod ở các route đã khai báo.

## WebSocket

Socket.IO có hai namespace:

- `/chat`: nhận event `send-message` và phát `receive-message`.
- `/payment`: nhận event `send-money` và phát `receive-money`.

Handshake yêu cầu header `Authorization: Bearer <access-token>`. Redis adapter được kết nối khi API khởi động để hỗ trợ chia sẻ sự kiện giữa các instance. Event hiện có là ví dụ xử lý cơ bản; hãy xem gateway tương ứng trước khi tích hợp nghiệp vụ phía client.

## Tác vụ nền

- **BullMQ:** khi tạo đơn, queue thêm job hủy payment đang chờ sau 24 giờ. Consumer xử lý hủy payment/order và hoàn tồn kho theo logic repository.
- **Cron:** mỗi ngày lúc 01:00, xóa refresh token đã hết hạn.
- **Redis cache:** cache manager dùng Redis làm storage.
- **Logging:** Pino ghi log ứng dụng vào `logs/app.log`.
- **Rate limit:** cấu hình hai mức throttler: 5 request/60 giây và 7 request/120 giây. Mức áp dụng cụ thể còn tùy metadata của route/guard.

## Kiểm tra và build

Các lệnh có sẵn trong `package.json`:

```bash
npm run build
npm test
npm run test:e2e
npm run lint
```

`npm run lint` đang bật tùy chọn tự sửa (`--fix`).

## Tài liệu trong dự án

- [Giới thiệu dự án](./docs/gioi-thieu-du-an.md)
- [Phân tích các đối tượng cơ sở dữ liệu](./docs/phan-tich-cac-doi-tuong-csdl.md)
- [Schema model](./docs/schema-model.md)
- [Authentication và Authorization](./docs/y-tuong-authenticate-authorize.md)
- [Quản lý user](./docs/quan-ly-user.md)
- [Two-Factor Authentication](./docs/2fa.md)
- [Prisma Migrate](./docs/prisma-migrate.md)
- [Lưu ý về Prisma](./docs/luu-y-prisma.md)
- [PostgreSQL](./docs/luu-y-ve-postgres.md)
- [Giải pháp cho race condition](./docs/giai-phap-cho-race-condition.md)
- [Redlock](./docs/redlock.md)

# TeenCare – Mini-App Quản Lý Học Sinh

Ứng dụng web mini cho phép quản lý thông tin Học sinh – Phụ huynh, tạo và lên lịch Lớp học, quản lý Gói học (Subscription).

## Tech Stack

| Layer | Công nghệ |
|-------|-----------|
| **Backend** | NestJS, TypeORM, PostgreSQL |
| **Frontend** | Next.js 15, React 19, Tailwind CSS 4, React Query |
| **DevOps** | Docker, Docker Compose |

## Chạy Local (Development)

### 1. Khởi chạy Database (PostgreSQL) bằng Docker
Nếu bạn không muốn chạy toàn bộ ứng dụng bằng Docker, bạn có thể chỉ khởi chạy riêng Database:
```bash
docker compose up -d db
```

### 2. Cài đặt và Chạy App
```bash
# Cài dependencies cho cả FE và BE
yarn install

# Chạy Backend
cd back-end && yarn start:dev    # API tại http://localhost:3002

# Chạy Frontend (trong tab terminal mới)
cd front-end && yarn dev         # UI tại http://localhost:3001
```

## Chạy toàn bộ bằng Docker (Production/Staging)
```bash
docker compose up --build
```

## Seed dữ liệu mẫu

```bash
# Qua API
curl -X POST http://localhost:3000/v1/seed

# Hoặc bấm nút "🌱 Seed dữ liệu mẫu" ở sidebar trên giao diện
```

Dữ liệu seed bao gồm: **2 phụ huynh, 3 học sinh, 3 lớp học, 3 gói học**.

## Database Schema

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────────┐
│   parents    │     │   students   │     │   class_registrations │
│──────────────│     │──────────────│     │──────────────────────│
│ id (PK)      │◄───┐│ id (PK)      │◄───┐│ id (PK)              │
│ name         │    ││ name         │    ││ class_id (FK)         │
│ phone        │    ││ dob          │    ││ student_id (FK)       │
│ email        │    ││ gender       │    ││ registered_at         │
│ created_at   │    ││ current_grade│    │└──────────────────────┘
│ updated_at   │    ││ parent_id(FK)│────┘
└──────────────┘    ││ created_at   │     ┌──────────────────────┐
                    ││ updated_at   │     │   subscriptions      │
                    │└──────────────┘     │──────────────────────│
                    │                     │ id (PK)              │
                    │                     │ student_id (FK)      │──┘
                    │ ┌──────────────┐    │ package_name         │
                    │ │   classes    │    │ start_date           │
                    │ │──────────────│    │ end_date             │
                    └─│ id (PK)      │    │ total_sessions       │
                      │ name         │    │ used_sessions        │
                      │ subject      │    │ created_at           │
                      │ day_of_week  │    │ updated_at           │
                      │ time_slot    │    └──────────────────────┘
                      │ teacher_name │
                      │ max_students │
                      │ created_at   │
                      │ updated_at   │
                      └──────────────┘
```

## API Endpoints

### Parents
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/v1/parents` | Tạo phụ huynh |
| `GET` | `/v1/parents` | Danh sách phụ huynh |
| `GET` | `/v1/parents/:id` | Chi tiết phụ huynh |

### Students
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/v1/students` | Tạo học sinh (kèm parent_id) |
| `GET` | `/v1/students` | Danh sách học sinh |
| `GET` | `/v1/students/:id` | Chi tiết học sinh (bao gồm parent) |

### Classes
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/v1/classes` | Tạo lớp mới |
| `GET` | `/v1/classes?day=Monday` | Danh sách lớp (lọc theo ngày) |

### Registrations
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/v1/classes/:class_id/register` | Đăng ký học sinh vào lớp |
| `DELETE` | `/v1/registrations/:id` | Hủy đăng ký |

**Business rules:**
- Không cho đăng ký nếu lớp đã đầy (`max_students`)
- Không cho đăng ký nếu trùng khung giờ trong cùng ngày
- Chỉ đăng ký khi gói học còn hiệu lực và còn buổi
- Hủy > 24h trước giờ học → hoàn 1 buổi; hủy < 24h → không hoàn

### Subscriptions
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/v1/subscriptions` | Tạo gói học |
| `GET` | `/v1/subscriptions/:id` | Xem trạng thái gói |
| `PATCH` | `/v1/subscriptions/:id/use` | Dùng 1 buổi |

### Seed
| Method | Endpoint | Mô tả |
|--------|----------|-------|
| `POST` | `/v1/seed` | Tạo dữ liệu mẫu |

## Ví dụ truy vấn (curl)

```bash
# Tạo phụ huynh
curl -X POST http://localhost:3002/v1/parents \
  -H 'Content-Type: application/json' \
  -d '{"name":"Nguyễn Văn A","phone":"0901234567","email":"a@gmail.com"}'

# Tạo học sinh
curl -X POST http://localhost:3002/v1/students \
  -H 'Content-Type: application/json' \
  -d '{"name":"Nguyễn Minh B","dob":"2012-05-15","gender":"male","current_grade":"7","parent_id":1}'

# Xem lớp theo ngày
curl http://localhost:3002/v1/classes?day=Monday

# Đăng ký lớp
curl -X POST http://localhost:3002/v1/classes/1/register \
  -H 'Content-Type: application/json' \
  -d '{"student_id":1}'

# Xem gói học
curl http://localhost:3002/v1/subscriptions/1
```
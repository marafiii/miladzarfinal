# فرانت‌اند میلادزار

پنل کاربری و پنل مدیریت React + Tailwind برای فروشگاه زیورآلات.

## اجرا

```bash
cd frontend
npm install
npm run dev
```

بک‌اند را روی پورت ۳۰۰۰ اجرا کنید. درخواست‌های `/api` به‌صورت خودکار پروکسی می‌شوند.

## پنل مدیریت (`/admin`)

ورود دمو: `admin@miladzar.com` (هر رمزی)

| مسیر | توضیح |
|------|--------|
| `/admin` | داشبورد — فروش، VIP، موجودی، طلا، نقد/سوال، سفارشات |
| `/admin/users` | کاربران، KYC، VIP، مسدودسازی (API) |
| `/admin/products` | CRUD محصولات (API داخلی) |
| `/admin/attributes` | ویژگی‌ها و مقادیر |
| `/admin/categories` | درخت دسته‌بندی |
| `/admin/collections` | کالکشن‌ها |
| `/admin/brands` | برندها |
| `/admin/orders` | سفارشات (mock) |
| `/admin/discounts` | کدهای تخفیف |
| `/admin/reviews` | تأیید نقد و پاسخ سوال |
| `/admin/gold` | قیمت طلا و محاسبه قیمت |
| `/admin/seo` | چک‌لیست سئو |
| `/admin/roles` | ماتریس دسترسی نقش‌ها |

## پنل کاربری

| مسیر | توضیح |
|------|--------|
| `/` | داشبورد — کیف پول، VIP، سفارشات، نمودار طلا |
| `/profile` | ویرایش پروفایل |
| `/kyc` | احراز هویت |
| `/security` | موبایل و رمز عبور |
| `/orders` | لیست سفارش‌ها |
| `/products` | محصولات + سبد + علاقه‌مندی |
| `/cart` | سبد خرید + کد تخفیف |
| `/reviews` | نقد و سوال |
| `/discounts` | کدهای تخفیف |

## APIهای متصل (پروکسی `/api` → `localhost:3000`)

### احراز هویت
- `POST /v1/client/auth/login/password` — ورود با موبایل و رمز
- `POST /v1/client/auth/login/otp/send` · `login/otp/verify` — ورود OTP
- `POST /v1/client/auth/credentials` — ثبت‌نام
- `POST /v1/client/auth/otp/send` · `otp/verify` — ثبت‌نام با موبایل

### کاربر
- `GET/PATCH /v1/client/users/:id/profile`
- `POST /v1/client/users/:id/kyc`
- `PATCH /v1/client/users/:id/password`

### فروشگاه
- `GET /v1/client/products` · `gold-price`
- `GET/POST /v1/client/discount-codes/*`
- `POST /v1/client/products/:id/reviews` · `questions`

### ادمین (`/v1/internal/...`)
- محصولات، دسته‌ها، برند، کالکشن، ویژگی‌ها، تخفیف، طلا، نقد/سوال، **کاربران**

### هنوز localStorage
- سفارشات (`/orders`) — جدول Order در بک‌اند نیست
- سبد و علاقه‌مندی
- ورود پنل ادمین (`admin@miladzar.com` محلی)

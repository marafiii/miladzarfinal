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
| `/admin/users` | کاربران، KYC، VIP، مسدودسازی (mock) |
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

## APIهای متصل

- `GET /v1/client/gold-price` — قیمت طلا
- `GET /v1/client/products` — لیست محصولات
- `POST /v1/client/discount-codes/apply` — اعمال تخفیف
- `POST /v1/client/products/:id/reviews` — ثبت نقد
- `POST /v1/client/auth/*` — ورود

پروفایل، سفارشات، سبد و علاقه‌مندی تا زمان API اختصاصی از localStorage استفاده می‌کنند.

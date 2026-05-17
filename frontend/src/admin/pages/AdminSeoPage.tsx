import { useState } from 'react';
import { AdminCard } from '../components/ui/AdminCard';

export function AdminSeoPage() {
  const [sitemapUrl] = useState(`${window.location.origin.replace('5173', '3000')}/api/v1/client/sitemap`);

  return (
    <div className="space-y-6">
      <AdminCard title="Sitemap">
        <p className="text-sm text-slate-600 mb-2">
          داده‌های sitemap از API محصولات:
        </p>
        <code className="block rounded bg-slate-100 p-3 text-xs" dir="ltr">{sitemapUrl}</code>
        <p className="mt-3 text-xs text-slate-400">
          در production: تولید خودکار sitemap.xml از محصولات، دسته‌ها و کالکشن‌های فعال
        </p>
      </AdminCard>

      <AdminCard title="چک‌لیست SEO محصولات">
        <ul className="space-y-2 text-sm">
          <li>✓ meta_title — فیلد در جدول products</li>
          <li>✓ meta_description — فیلد در جدول products</li>
          <li>✓ canonical_url — جلوگیری از duplicate content</li>
          <li>✓ og_image_url — Open Graph</li>
          <li>✓ no_index — کنترل ایندکس</li>
          <li>✓ slug — URL-friendly</li>
          <li>✓ gtin — Google Shopping</li>
          <li>✓ Schema.org Product + AggregateRating + Offer</li>
          <li>✓ FAQPage از product_questions</li>
          <li>✓ BreadcrumbList از دسته‌بندی</li>
        </ul>
      </AdminCard>

      <AdminCard title="Rich Snippets">
        <p className="text-sm text-slate-600">
          JSON-LD از <code className="bg-slate-100 px-1">GET /v1/client/products/:slug/schema</code> تولید می‌شود.
        </p>
      </AdminCard>

      <AdminCard title="فیلترها و SEO">
        <p className="text-sm text-slate-600">
          فیلترهای داینامیک با پارامتر <code dir="ltr">attrs[material]=gold</code> — برای SEO از صفحات لندینگ
          اختصاصی با canonical به دسته اصلی استفاده کنید.
        </p>
      </AdminCard>
    </div>
  );
}

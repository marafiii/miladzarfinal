import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { formatPrice } from '../lib/format';
import * as productService from '../services/product.service';
import * as wishlistService from '../services/wishlist.service';
import type { ProductSummary } from '../types';

const AVAIL_LABELS: Record<string, string> = {
  IN_STOCK: 'موجود',
  OUT_OF_STOCK: 'ناموجود',
  PRE_ORDER: 'پیش‌سفارش',
  READY_TO_SHIP: 'آماده ارسال',
};

export function ProductsPage() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [search, setSearch] = useState('');
  const [wishlist, setWishlist] = useState<ProductSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    productService.listProducts({ limit: 24, search: search || undefined })
      .then((r) => setItems(r.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { setWishlist(wishlistService.loadWishlist(user?.id)); }, [user?.id]);

  const toggleWish = (p: ProductSummary) => {
    setWishlist(wishlistService.toggleWishlist(p, user?.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="جستجوی محصول..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Button variant="secondary" onClick={load}>جستجو</Button>
      </div>

      {loading ? (
        <p className="text-ink-400">در حال بارگذاری...</p>
      ) : items.length === 0 ? (
        <Card><p className="text-ink-500">محصولی یافت نشد. API بک‌اند را اجرا کنید.</p></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => {
            const price = p.salePrice ?? p.basePrice ?? 0;
            const inWish = wishlist.some((w) => w.id === p.id);
            return (
              <Card key={p.id} className="!p-0 overflow-hidden">
                <div className="aspect-square bg-gold-100">
                  {p.primaryImage ? (
                    <img src={p.primaryImage} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl text-gold-300">◇</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-ink-900 line-clamp-2">{p.name}</h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="font-bold text-gold-700">{formatPrice(price)}</span>
                    {p.hasDiscount && p.salePrice && p.basePrice && (
                      <span className="text-xs text-ink-400 line-through">{formatPrice(p.basePrice)}</span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge color={p.availability === 'IN_STOCK' ? 'success' : 'warning'}>
                      {AVAIL_LABELS[p.availability] ?? p.availability}
                    </Badge>
                    {p.ratingCount ? (
                      <Badge>★ {p.ratingAverage?.toFixed(1)} ({p.ratingCount})</Badge>
                    ) : null}
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      className="flex-1 !py-2 !text-xs"
                      disabled={p.availability === 'OUT_OF_STOCK'}
                      onClick={() => addItem({
                        productId: p.id,
                        slug: p.slug,
                        name: p.name,
                        image: p.primaryImage,
                        unitPrice: price,
                      })}
                    >
                      افزودن به سبد
                    </Button>
                    <Button
                      variant="ghost"
                      className="!px-3"
                      onClick={() => toggleWish(p)}
                    >
                      {inWish ? '♥' : '♡'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { formatPrice } from '../lib/format';
import * as wishlistService from '../services/wishlist.service';
import type { ProductSummary } from '../types';

export function WishlistPage() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [items, setItems] = useState<ProductSummary[]>([]);

  useEffect(() => {
    setItems(wishlistService.loadWishlist(user?.id));
  }, [user?.id]);

  const remove = (id: string) => {
    const next = items.filter((p) => p.id !== id);
    wishlistService.saveWishlist(next, user?.id);
    setItems(next);
  };

  return (
    <Card title={`علاقه‌مندی‌ها (${items.length})`}>
      {items.length === 0 ? (
        <p className="text-ink-400">لیست علاقه‌مندی خالی است.</p>
      ) : (
        <ul className="divide-y divide-gold-100">
          {items.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-gold-700">{formatPrice(p.salePrice ?? p.basePrice ?? 0)}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="!text-xs"
                  onClick={() => addItem({
                    productId: p.id,
                    slug: p.slug,
                    name: p.name,
                    image: p.primaryImage,
                    unitPrice: p.salePrice ?? p.basePrice ?? 0,
                  })}
                >
                  سبد
                </Button>
                <Button variant="ghost" className="!text-xs" onClick={() => remove(p.id)}>حذف</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

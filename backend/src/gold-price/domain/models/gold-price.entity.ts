export type GoldPriceSource = 'API' | 'MANUAL';

export interface GoldPriceSnapshot {
  id:              string;
  source:          GoldPriceSource;
  pricePerGram24k: number;   // ریال
  pricePerGram22k: number;
  pricePerGram21k: number;
  pricePerGram18k: number;
  currency:        string;
  note:            string | null;
  createdAt:       Date;
}

/** برای یک عیار مشخص قیمت گرم را برمی‌گرداند */
export function priceForKarat(
  snapshot: GoldPriceSnapshot,
  karat: 18 | 21 | 22 | 24,
): number {
  switch (karat) {
    case 18: return snapshot.pricePerGram18k;
    case 21: return snapshot.pricePerGram21k;
    case 22: return snapshot.pricePerGram22k;
    case 24: return snapshot.pricePerGram24k;
  }
}

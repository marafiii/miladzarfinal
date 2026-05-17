import type { MediaEntity } from '../models/entities/media.entity.js';
import type { ProductImageEntity } from '../models/entities/product-image.entity.js';

export const PRODUCT_IMAGE_REPOSITORY = Symbol('PRODUCT_IMAGE_REPOSITORY');

export interface GalleryItem {
  id: string;
  mediaId: string;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: Date;
  media: MediaEntity;
}

export interface ProductImageRepositoryPort {
  findByProduct(productId: string): Promise<GalleryItem[]>;
  findById(id: string): Promise<ProductImageEntity | null>;
  attach(productId: string, mediaId: string, sortOrder: number): Promise<ProductImageEntity>;
  updateSortOrders(items: { id: string; sortOrder: number }[]): Promise<void>;
  setPrimary(productId: string, productImageId: string): Promise<void>;
  delete(id: string): Promise<void>;
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import type {
  GalleryItem,
  ProductImageRepositoryPort,
} from '../interfaces/product-image-repository.interface.js';
import { ProductImageEntity } from '../models/entities/product-image.entity.js';
import { MediaEntity, type MediaStatus } from '../models/entities/media.entity.js';

@Injectable()
export class ProductImageRepository implements ProductImageRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findByProduct(productId: string): Promise<GalleryItem[]> {
    const rows = await this.prisma.productImage.findMany({
      where: { productId },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      include: { media: true },
    });

    return rows.map((r) => ({
      id:        r.id,
      mediaId:   r.mediaId,
      sortOrder: r.sortOrder,
      isPrimary: r.isPrimary,
      createdAt: r.createdAt,
      media:     this.mapMedia(r.media),
    }));
  }

  async findById(id: string): Promise<ProductImageEntity | null> {
    const row = await this.prisma.productImage.findUnique({ where: { id } });
    return row
      ? new ProductImageEntity(row.id, row.productId, row.mediaId, row.sortOrder, row.isPrimary, row.createdAt)
      : null;
  }

  async attach(productId: string, mediaId: string, sortOrder: number): Promise<ProductImageEntity> {
    const row = await this.prisma.productImage.create({
      data: { productId, mediaId, sortOrder },
    });
    return new ProductImageEntity(row.id, row.productId, row.mediaId, row.sortOrder, row.isPrimary, row.createdAt);
  }

  async updateSortOrders(items: { id: string; sortOrder: number }[]): Promise<void> {
    await this.prisma.$transaction(
      items.map(({ id, sortOrder }) =>
        this.prisma.productImage.update({ where: { id }, data: { sortOrder } }),
      ),
    );
  }

  async setPrimary(productId: string, productImageId: string): Promise<void> {
    await this.prisma.$transaction([
      // Clear existing primary
      this.prisma.productImage.updateMany({
        where: { productId, isPrimary: true },
        data:  { isPrimary: false },
      }),
      // Set new primary
      this.prisma.productImage.update({
        where: { id: productImageId },
        data:  { isPrimary: true },
      }),
    ]);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.productImage.delete({ where: { id } });
  }

  private mapMedia(row: {
    id: string; disk: string; bucket: string; filePath: string;
    fileName: string; originalName: string; mimeType: string;
    extension: string; size: number; width: number | null;
    height: number | null; altText: string | null; status: string;
    urlOriginal: string | null; urlThumbnail: string | null;
    urlMedium: string | null; urlLarge: string | null;
    createdAt: Date; updatedAt: Date;
  }): MediaEntity {
    return new MediaEntity(
      row.id, row.disk, row.bucket, row.filePath, row.fileName,
      row.originalName, row.mimeType, row.extension, row.size,
      row.width, row.height, row.altText, row.status as MediaStatus,
      row.urlOriginal, row.urlThumbnail, row.urlMedium, row.urlLarge,
      row.createdAt, row.updatedAt,
    );
  }
}

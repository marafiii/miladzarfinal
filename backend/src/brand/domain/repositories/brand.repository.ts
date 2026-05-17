import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';

export interface BrandDto {
  id: string; name: string; slug: string; logo: string | null;
  description: string | null; isActive: boolean; sortOrder: number;
  createdAt: Date; updatedAt: Date;
}

export const BRAND_REPOSITORY = Symbol('BRAND_REPOSITORY');

export interface BrandRepositoryPort {
  findAll(): Promise<BrandDto[]>;
  findById(id: string): Promise<BrandDto | null>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  create(data: { name: string; slug: string; logo?: string | null; description?: string | null; sortOrder?: number }): Promise<BrandDto>;
  update(id: string, data: Partial<{ name: string; slug: string; logo: string | null; description: string | null; isActive: boolean; sortOrder: number }>): Promise<BrandDto>;
  delete(id: string): Promise<void>;
}

@Injectable()
export class BrandRepository implements BrandRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  findAll() { return this.prisma.brand.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }); }
  findById(id: string) { return this.prisma.brand.findUnique({ where: { id } }); }
  async slugExists(slug: string, excludeId?: string) {
    return (await this.prisma.brand.count({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) } })) > 0;
  }
  create(data: { name: string; slug: string; logo?: string | null; description?: string | null; sortOrder?: number }) {
    return this.prisma.brand.create({ data: { ...data, logo: data.logo ?? null, description: data.description ?? null, sortOrder: data.sortOrder ?? 0 } });
  }
  update(id: string, data: object) { return this.prisma.brand.update({ where: { id }, data }); }
  delete(id: string) { return this.prisma.brand.delete({ where: { id } }).then(() => undefined); }
}

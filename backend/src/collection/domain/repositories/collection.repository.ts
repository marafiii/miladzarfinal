import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';

export const COLLECTION_REPOSITORY = Symbol('COLLECTION_REPOSITORY');

export interface CollectionRepositoryPort {
  findAll(): Promise<object[]>;
  findById(id: string): Promise<object | null>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  create(data: { name: string; slug: string; description?: string | null; image?: string | null; sortOrder?: number }): Promise<object>;
  update(id: string, data: object): Promise<object>;
  delete(id: string): Promise<void>;
}

@Injectable()
export class CollectionRepository implements CollectionRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  findAll() { return this.prisma.collection.findMany({ orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }); }
  findById(id: string) { return this.prisma.collection.findUnique({ where: { id } }); }
  async slugExists(slug: string, excludeId?: string) {
    return (await this.prisma.collection.count({ where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) } })) > 0;
  }
  create(data: { name: string; slug: string; description?: string | null; image?: string | null; sortOrder?: number }) {
    return this.prisma.collection.create({ data: { name: data.name, slug: data.slug, description: data.description ?? null, image: data.image ?? null, sortOrder: data.sortOrder ?? 0 } });
  }
  update(id: string, data: object) { return this.prisma.collection.update({ where: { id }, data }); }
  delete(id: string) { return this.prisma.collection.delete({ where: { id } }).then(() => undefined); }
}

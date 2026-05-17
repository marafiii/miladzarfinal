import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import {
  type CategoryRepositoryPort,
  type CreateCategoryInput,
  type UpdateCategoryInput,
  type SortItem,
} from '../interfaces/category-repository.interface.js';
import { CategoryEntity } from '../models/entities/category.entity.js';

@Injectable()
export class CategoryRepository implements CategoryRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<CategoryEntity[]> {
    const rows = await this.prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return rows.map(this.map);
  }

  async findById(id: string): Promise<CategoryEntity | null> {
    const row = await this.prisma.category.findUnique({ where: { id } });
    return row ? this.map(row) : null;
  }

  async findBySlug(slug: string): Promise<CategoryEntity | null> {
    const row = await this.prisma.category.findUnique({ where: { slug } });
    return row ? this.map(row) : null;
  }

  async findDescendantIds(id: string): Promise<string[]> {
    const all = await this.prisma.category.findMany({
      select: { id: true, parentId: true },
    });

    // Build parent→children map and BFS from target id
    const childMap = new Map<string | null, string[]>();
    for (const { id: cId, parentId } of all) {
      if (!childMap.has(parentId)) childMap.set(parentId, []);
      childMap.get(parentId)!.push(cId);
    }

    const descendants: string[] = [];
    const queue = [id];
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const child of childMap.get(current) ?? []) {
        descendants.push(child);
        queue.push(child);
      }
    }
    return descendants;
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const row = await this.prisma.category.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    return row !== null;
  }

  async create(input: CreateCategoryInput): Promise<CategoryEntity> {
    const row = await this.prisma.category.create({
      data: {
        name: input.name,
        slug: input.slug,
        parentId: input.parentId ?? null,
        image: input.image ?? null,
        description: input.description ?? null,
        sortOrder: input.sortOrder ?? 0,
        isActive: input.isActive ?? true,
      },
    });
    return this.map(row);
  }

  async update(id: string, input: UpdateCategoryInput): Promise<CategoryEntity> {
    const row = await this.prisma.category.update({
      where: { id },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.slug !== undefined && { slug: input.slug }),
        ...(input.parentId !== undefined && { parentId: input.parentId }),
        ...(input.image !== undefined && { image: input.image }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.sortOrder !== undefined && { sortOrder: input.sortOrder }),
        ...(input.isActive !== undefined && { isActive: input.isActive }),
      },
    });
    return this.map(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }

  async updateSortOrders(items: SortItem[]): Promise<void> {
    await this.prisma.$transaction(
      items.map(({ id, sortOrder }) =>
        this.prisma.category.update({ where: { id }, data: { sortOrder } }),
      ),
    );
  }

  private map(row: {
    id: string;
    name: string;
    slug: string;
    parentId: string | null;
    image: string | null;
    description: string | null;
    sortOrder: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): CategoryEntity {
    return new CategoryEntity(
      row.id,
      row.name,
      row.slug,
      row.parentId,
      row.image,
      row.description,
      row.sortOrder,
      row.isActive,
      row.createdAt,
      row.updatedAt,
    );
  }
}

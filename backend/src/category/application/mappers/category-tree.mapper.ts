import type { CategoryEntity } from '../../domain/models/entities/category.entity.js';

export interface CategoryTreeNode {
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
  children: CategoryTreeNode[];
}

/** Assembles a flat list of categories into a recursive tree in-memory (one DB query). */
export function buildCategoryTree(
  all: CategoryEntity[],
  parentId: string | null = null,
): CategoryTreeNode[] {
  return all
    .filter((c) => c.parentId === parentId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      parentId: c.parentId,
      image: c.image,
      description: c.description,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      children: buildCategoryTree(all, c.id),
    }));
}

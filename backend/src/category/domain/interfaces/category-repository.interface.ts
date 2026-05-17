import type { CategoryEntity } from '../models/entities/category.entity.js';

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');

export interface CreateCategoryInput {
  name: string;
  slug: string;
  parentId?: string | null;
  image?: string | null;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryInput {
  name?: string;
  slug?: string;
  parentId?: string | null;
  image?: string | null;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
}

export interface SortItem {
  id: string;
  sortOrder: number;
}

export interface CategoryRepositoryPort {
  findAll(): Promise<CategoryEntity[]>;
  findById(id: string): Promise<CategoryEntity | null>;
  findBySlug(slug: string): Promise<CategoryEntity | null>;
  /** Returns IDs of all recursive descendants of the given category */
  findDescendantIds(id: string): Promise<string[]>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  create(input: CreateCategoryInput): Promise<CategoryEntity>;
  update(id: string, input: UpdateCategoryInput): Promise<CategoryEntity>;
  delete(id: string): Promise<void>;
  updateSortOrders(items: SortItem[]): Promise<void>;
}

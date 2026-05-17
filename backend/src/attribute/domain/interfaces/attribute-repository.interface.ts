import type { AttributeEntity, AttributeValueEntity, FilterType, InputType } from '../models/entities/attribute.entity.js';

export const ATTRIBUTE_REPOSITORY = Symbol('ATTRIBUTE_REPOSITORY');

export interface CreateAttributeInput {
  name: string;
  slug: string;
  displayName: string;
  unit?: string | null;
  filterType: FilterType;
  inputType: InputType;
  isGlobal?: boolean;
  isFiltrable?: boolean;
  isRequired?: boolean;
  sortOrder?: number;
}

export interface UpdateAttributeInput extends Partial<CreateAttributeInput> {
  isActive?: boolean;
}

export interface CreateAttributeValueInput {
  attributeId: string;
  value: string;
  label: string;
  slug: string;
  colorHex?: string | null;
  numericVal?: number | null;
  sortOrder?: number;
}

export interface UpdateAttributeValueInput extends Partial<Omit<CreateAttributeValueInput, 'attributeId'>> {
  isActive?: boolean;
}

export interface AttributeRepositoryPort {
  findAll(includeValues?: boolean): Promise<AttributeEntity[]>;
  findById(id: string, includeValues?: boolean): Promise<AttributeEntity | null>;
  findBySlug(slug: string, includeValues?: boolean): Promise<AttributeEntity | null>;
  slugExists(slug: string, excludeId?: string): Promise<boolean>;
  create(input: CreateAttributeInput): Promise<AttributeEntity>;
  update(id: string, input: UpdateAttributeInput): Promise<AttributeEntity>;
  delete(id: string): Promise<void>;

  // Attribute Values
  findValueById(id: string): Promise<AttributeValueEntity | null>;
  createValue(input: CreateAttributeValueInput): Promise<AttributeValueEntity>;
  updateValue(id: string, input: UpdateAttributeValueInput): Promise<AttributeValueEntity>;
  deleteValue(id: string): Promise<void>;
  valueSlugExistsInAttribute(attributeId: string, slug: string, excludeId?: string): Promise<boolean>;

  // Category ↔ Attribute links
  linkToCategory(categoryId: string, attributeId: string, sortOrder?: number): Promise<void>;
  unlinkFromCategory(categoryId: string, attributeId: string): Promise<void>;
  findByCategoryId(categoryId: string): Promise<AttributeEntity[]>;
}

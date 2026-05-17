import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import type {
  AttributeRepositoryPort,
  CreateAttributeInput,
  CreateAttributeValueInput,
  UpdateAttributeInput,
  UpdateAttributeValueInput,
} from '../interfaces/attribute-repository.interface.js';
import {
  AttributeEntity,
  AttributeValueEntity,
  type FilterType,
  type InputType,
} from '../models/entities/attribute.entity.js';

@Injectable()
export class AttributeRepository implements AttributeRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  // ─── Attributes ────────────────────────────────────────────────────────────

  async findAll(includeValues = false): Promise<AttributeEntity[]> {
    const rows = await this.prisma.attribute.findMany({
      where: {},
      include: includeValues ? { values: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } } : undefined,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
    return rows.map((r) => this.mapAttribute(r));
  }

  async findById(id: string, includeValues = false): Promise<AttributeEntity | null> {
    const row = await this.prisma.attribute.findUnique({
      where: { id },
      include: includeValues ? { values: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } } : undefined,
    });
    return row ? this.mapAttribute(row) : null;
  }

  async findBySlug(slug: string, includeValues = false): Promise<AttributeEntity | null> {
    const row = await this.prisma.attribute.findUnique({
      where: { slug },
      include: includeValues ? { values: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } } : undefined,
    });
    return row ? this.mapAttribute(row) : null;
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.attribute.count({
      where: { slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    });
    return count > 0;
  }

  async create(input: CreateAttributeInput): Promise<AttributeEntity> {
    const row = await this.prisma.attribute.create({
      data: {
        name:        input.name,
        slug:        input.slug,
        displayName: input.displayName,
        unit:        input.unit     ?? null,
        filterType:  input.filterType,
        inputType:   input.inputType,
        isGlobal:    input.isGlobal    ?? true,
        isFiltrable: input.isFiltrable ?? true,
        isRequired:  input.isRequired  ?? false,
        sortOrder:   input.sortOrder   ?? 0,
      },
    });
    return this.mapAttribute(row);
  }

  async update(id: string, input: UpdateAttributeInput): Promise<AttributeEntity> {
    const row = await this.prisma.attribute.update({ where: { id }, data: input });
    return this.mapAttribute(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.attribute.delete({ where: { id } });
  }

  // ─── Attribute Values ─────────────────────────────────────────────────────

  async findValueById(id: string): Promise<AttributeValueEntity | null> {
    const row = await this.prisma.attributeValue.findUnique({ where: { id } });
    return row ? this.mapValue(row) : null;
  }

  async createValue(input: CreateAttributeValueInput): Promise<AttributeValueEntity> {
    const row = await this.prisma.attributeValue.create({
      data: {
        attributeId: input.attributeId,
        value:       input.value,
        label:       input.label,
        slug:        input.slug,
        colorHex:    input.colorHex   ?? null,
        numericVal:  input.numericVal ?? null,
        sortOrder:   input.sortOrder  ?? 0,
      },
    });
    return this.mapValue(row);
  }

  async updateValue(id: string, input: UpdateAttributeValueInput): Promise<AttributeValueEntity> {
    const row = await this.prisma.attributeValue.update({ where: { id }, data: input });
    return this.mapValue(row);
  }

  async deleteValue(id: string): Promise<void> {
    await this.prisma.attributeValue.delete({ where: { id } });
  }

  async valueSlugExistsInAttribute(attributeId: string, slug: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.attributeValue.count({
      where: { attributeId, slug, ...(excludeId ? { NOT: { id: excludeId } } : {}) },
    });
    return count > 0;
  }

  // ─── Category Links ───────────────────────────────────────────────────────

  async linkToCategory(categoryId: string, attributeId: string, sortOrder = 0): Promise<void> {
    await this.prisma.categoryAttribute.upsert({
      where: { categoryId_attributeId: { categoryId, attributeId } },
      create: { categoryId, attributeId, sortOrder },
      update: { sortOrder },
    });
  }

  async unlinkFromCategory(categoryId: string, attributeId: string): Promise<void> {
    await this.prisma.categoryAttribute.deleteMany({ where: { categoryId, attributeId } });
  }

  async findByCategoryId(categoryId: string): Promise<AttributeEntity[]> {
    const links = await this.prisma.categoryAttribute.findMany({
      where: { categoryId },
      include: {
        attribute: {
          include: { values: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } } },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });
    return links.map((l) => this.mapAttribute(l.attribute));
  }

  // ─── Mappers ──────────────────────────────────────────────────────────────

  private mapAttribute(row: {
    id: string; name: string; slug: string; displayName: string; unit: string | null;
    filterType: string; inputType: string; isGlobal: boolean; isFiltrable: boolean;
    isRequired: boolean; sortOrder: number; isActive: boolean;
    createdAt: Date; updatedAt: Date;
    values?: { id: string; attributeId: string; value: string; label: string; slug: string;
               colorHex: string | null; numericVal: { toNumber(): number } | null;
               sortOrder: number; isActive: boolean }[];
  }): AttributeEntity {
    return new AttributeEntity(
      row.id, row.name, row.slug, row.displayName, row.unit,
      row.filterType as FilterType, row.inputType as InputType,
      row.isGlobal, row.isFiltrable, row.isRequired, row.sortOrder, row.isActive,
      row.createdAt, row.updatedAt,
      row.values?.map((v) => this.mapValue(v)),
    );
  }

  private mapValue(row: {
    id: string; attributeId: string; value: string; label: string; slug: string;
    colorHex: string | null; numericVal: { toNumber(): number } | null;
    sortOrder: number; isActive: boolean;
  }): AttributeValueEntity {
    return new AttributeValueEntity(
      row.id, row.attributeId, row.value, row.label, row.slug,
      row.colorHex, row.numericVal?.toNumber() ?? null, row.sortOrder, row.isActive,
    );
  }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';
import type { GoldPriceSnapshot, GoldPriceSource } from '../models/gold-price.entity.js';

export const GOLD_PRICE_REPOSITORY = Symbol('GOLD_PRICE_REPOSITORY');

export interface GoldPriceRepositoryPort {
  save(snapshot: Omit<GoldPriceSnapshot, 'id' | 'createdAt'>): Promise<GoldPriceSnapshot>;
  findLatest(): Promise<GoldPriceSnapshot | null>;
  findHistory(limit: number): Promise<GoldPriceSnapshot[]>;
}

@Injectable()
export class GoldPriceRepository implements GoldPriceRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(data: Omit<GoldPriceSnapshot, 'id' | 'createdAt'>): Promise<GoldPriceSnapshot> {
    const row = await this.prisma.goldPrice.create({
      data: {
        source:          data.source as 'API' | 'MANUAL',
        pricePerGram24k: data.pricePerGram24k,
        pricePerGram22k: data.pricePerGram22k,
        pricePerGram21k: data.pricePerGram21k,
        pricePerGram18k: data.pricePerGram18k,
        currency:        data.currency,
        note:            data.note ?? null,
      },
    });
    return this.map(row);
  }

  async findLatest(): Promise<GoldPriceSnapshot | null> {
    const row = await this.prisma.goldPrice.findFirst({
      orderBy: { createdAt: 'desc' },
    });
    return row ? this.map(row) : null;
  }

  async findHistory(limit = 50): Promise<GoldPriceSnapshot[]> {
    const rows = await this.prisma.goldPrice.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    return rows.map((r) => this.map(r));
  }

  private map(row: {
    id: string; source: string;
    pricePerGram24k: { toNumber(): number };
    pricePerGram22k: { toNumber(): number };
    pricePerGram21k: { toNumber(): number };
    pricePerGram18k: { toNumber(): number };
    currency: string; note: string | null; createdAt: Date;
  }): GoldPriceSnapshot {
    return {
      id:              row.id,
      source:          row.source as GoldPriceSource,
      pricePerGram24k: row.pricePerGram24k.toNumber(),
      pricePerGram22k: row.pricePerGram22k.toNumber(),
      pricePerGram21k: row.pricePerGram21k.toNumber(),
      pricePerGram18k: row.pricePerGram18k.toNumber(),
      currency:        row.currency,
      note:            row.note,
      createdAt:       row.createdAt,
    };
  }
}

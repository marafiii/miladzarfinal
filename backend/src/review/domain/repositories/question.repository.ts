import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';

export const QUESTION_REPOSITORY = Symbol('QUESTION_REPOSITORY');

export interface QuestionRepositoryPort {
  create(data: { productId: string; userId?: string | null; authorName: string; authorEmail?: string | null; question: string }): Promise<object>;
  findByProduct(productId: string, limit?: number): Promise<object[]>;
  findPending(limit?: number): Promise<object[]>;
  approve(id: string): Promise<object>;
  answer(id: string, answer: string): Promise<object>;
  delete(id: string): Promise<void>;
}

@Injectable()
export class QuestionRepository implements QuestionRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  create(data: { productId: string; userId?: string | null; authorName: string; authorEmail?: string | null; question: string }) {
    return this.prisma.productQuestion.create({ data: { ...data, userId: data.userId ?? null, authorEmail: data.authorEmail ?? null } });
  }

  findByProduct(productId: string, limit = 20) {
    return this.prisma.productQuestion.findMany({
      where: { productId, status: 'APPROVED', answer: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }

  findPending(limit = 50) {
    return this.prisma.productQuestion.findMany({
      where: { status: 'PENDING' },
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
  }

  approve(id: string) { return this.prisma.productQuestion.update({ where: { id }, data: { status: 'APPROVED' } }); }

  answer(id: string, answer: string) {
    return this.prisma.productQuestion.update({
      where: { id },
      data: { answer, answeredAt: new Date(), status: 'APPROVED' },
    });
  }

  async delete(id: string) { await this.prisma.productQuestion.delete({ where: { id } }); }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/prisma/prisma.service.js';

export const REVIEW_REPOSITORY = Symbol('REVIEW_REPOSITORY');

export interface CreateReviewInput {
  productId:       string;
  userId?:         string | null;
  authorName:      string;
  authorEmail?:    string | null;
  title?:          string | null;
  body:            string;
  rating:          number;
  verifiedPurchase?: boolean;
}

export interface ReviewRepositoryPort {
  create(input: CreateReviewInput): Promise<object>;
  findByProduct(productId: string, status?: string, limit?: number, offset?: number): Promise<object[]>;
  countByProduct(productId: string, status?: string): Promise<number>;
  findPending(limit?: number): Promise<object[]>;
  approve(id: string, adminReply?: string | null): Promise<object>;
  reject(id: string): Promise<object>;
  findById(id: string): Promise<object | null>;
  delete(id: string): Promise<void>;
}

@Injectable()
export class ReviewRepository implements ReviewRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  create(input: CreateReviewInput) {
    return this.prisma.productReview.create({
      data: {
        productId:       input.productId,
        userId:          input.userId          ?? null,
        authorName:      input.authorName,
        authorEmail:     input.authorEmail     ?? null,
        title:           input.title           ?? null,
        body:            input.body,
        rating:          input.rating,
        verifiedPurchase: input.verifiedPurchase ?? false,
      },
    });
  }

  findByProduct(productId: string, status = 'APPROVED', limit = 20, offset = 0) {
    return this.prisma.productReview.findMany({
      where: { productId, status: status as 'APPROVED' },
      orderBy: [{ helpfulCount: 'desc' }, { createdAt: 'desc' }],
      take: limit,
      skip: offset,
    });
  }

  countByProduct(productId: string, status = 'APPROVED') {
    return this.prisma.productReview.count({
      where: { productId, status: status as 'APPROVED' },
    });
  }

  findPending(limit = 50) {
    return this.prisma.productReview.findMany({
      where: { status: 'PENDING' },
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: 'asc' },
      take: limit,
    });
  }

  approve(id: string, adminReply?: string | null) {
    return this.prisma.productReview.update({
      where: { id },
      data: {
        status:         'APPROVED',
        adminReply:     adminReply ?? null,
        adminRepliedAt: adminReply ? new Date() : null,
      },
    });
  }

  reject(id: string) {
    return this.prisma.productReview.update({ where: { id }, data: { status: 'REJECTED' } });
  }

  findById(id: string) { return this.prisma.productReview.findUnique({ where: { id } }); }

  async delete(id: string) { await this.prisma.productReview.delete({ where: { id } }); }
}

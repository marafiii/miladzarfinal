import {
  Body, Controller, Get, HttpCode, HttpStatus, Inject,
  Param, Post, Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { REVIEW_REPOSITORY, type ReviewRepositoryPort } from '../../../domain/repositories/review.repository.js';
import { QUESTION_REPOSITORY, type QuestionRepositoryPort } from '../../../domain/repositories/question.repository.js';
import { CreateReviewDto, CreateQuestionDto } from '../../dtos/review.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

class PaginationQuery {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) limit?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(0) offset?: number;
}

@ApiTags('reviews')
@Controller('v1/client')
export class ReviewClientController {
  constructor(
    @Inject(REVIEW_REPOSITORY)  private readonly reviews:   ReviewRepositoryPort,
    @Inject(QUESTION_REPOSITORY) private readonly questions: QuestionRepositoryPort,
  ) {}

  // ─── Reviews ────────────────────────────────────────────────────────────────

  @Get('products/:slug/reviews')
  @ApiOperation({ summary: 'نقد و بررسی‌های یک محصول (تأیید‌شده)' })
  @ApiQuery({ name: 'limit', required: false }) @ApiQuery({ name: 'offset', required: false })
  async listReviews(
    @Param('slug') productId: string,
    @Query() q: PaginationQuery,
  ) {
    const limit = Math.min(q.limit ?? 20, 50);
    const [items, total] = await Promise.all([
      this.reviews.findByProduct(productId, 'APPROVED', limit, q.offset ?? 0),
      this.reviews.countByProduct(productId, 'APPROVED'),
    ]);
    return {
      data: items,
      meta: {
        status_code: 200, timestamp: new Date().toISOString(),
        pagination: { total_items: total, limit, offset: q.offset ?? 0 },
      },
    };
  }

  @Post('products/:productId/reviews')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'ثبت نقد جدید',
    description: 'نقد ابتدا PENDING می‌شود و پس از تأیید ادمین نمایش داده می‌شود.',
  })
  async createReview(@Param('productId') productId: string, @Body() dto: CreateReviewDto) {
    const review = await this.reviews.create({ productId, ...dto });
    return toApiSuccess(review, HttpStatus.CREATED);
  }

  // ─── Questions ───────────────────────────────────────────────────────────────

  @Get('products/:productId/questions')
  @ApiOperation({ summary: 'سوال و جواب‌های یک محصول (پاسخ‌داده‌شده)' })
  async listQuestions(@Param('productId') productId: string) {
    const items = await this.questions.findByProduct(productId);
    return toApiSuccess(items);
  }

  @Post('products/:productId/questions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'ثبت سوال جدید درباره محصول' })
  async createQuestion(@Param('productId') productId: string, @Body() dto: CreateQuestionDto) {
    const question = await this.questions.create({ productId, ...dto });
    return toApiSuccess(question, HttpStatus.CREATED);
  }
}

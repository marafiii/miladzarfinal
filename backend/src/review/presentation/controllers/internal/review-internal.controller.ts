import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus,
  Inject, NotFoundException, Param, Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { REVIEW_REPOSITORY, type ReviewRepositoryPort } from '../../../domain/repositories/review.repository.js';
import { QUESTION_REPOSITORY, type QuestionRepositoryPort } from '../../../domain/repositories/question.repository.js';
import { ApproveReviewDto, AnswerQuestionDto } from '../../dtos/review.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

@ApiTags('reviews-internal')
@Controller('v1/internal')
export class ReviewInternalController {
  constructor(
    @Inject(REVIEW_REPOSITORY)   private readonly reviews:   ReviewRepositoryPort,
    @Inject(QUESTION_REPOSITORY) private readonly questions: QuestionRepositoryPort,
  ) {}

  // ─── Reviews ────────────────────────────────────────────────────────────────

  @Get('reviews/pending')
  @ApiOperation({ summary: 'لیست نقدهای در انتظار تأیید' })
  async pendingReviews() {
    return toApiSuccess(await this.reviews.findPending(100));
  }

  @Post('reviews/:id/approve')
  @ApiOperation({ summary: 'تأیید نقد (+ پاسخ اختیاری ادمین)' })
  async approve(@Param('id') id: string, @Body() dto: ApproveReviewDto) {
    const r = await this.reviews.findById(id);
    if (!r) throw new NotFoundException('نقد یافت نشد.');
    return toApiSuccess(await this.reviews.approve(id, dto.adminReply));
  }

  @Post('reviews/:id/reject')
  @ApiOperation({ summary: 'رد نقد' })
  async reject(@Param('id') id: string) {
    if (!await this.reviews.findById(id)) throw new NotFoundException('نقد یافت نشد.');
    return toApiSuccess(await this.reviews.reject(id));
  }

  @Delete('reviews/:id')
  @ApiOperation({ summary: 'حذف نقد' })
  async deleteReview(@Param('id') id: string) {
    if (!await this.reviews.findById(id)) throw new NotFoundException('نقد یافت نشد.');
    await this.reviews.delete(id);
    return toApiSuccess({ deleted: true });
  }

  // ─── Questions ───────────────────────────────────────────────────────────────

  @Get('questions/pending')
  @ApiOperation({ summary: 'لیست سوال‌های در انتظار بررسی' })
  async pendingQuestions() {
    return toApiSuccess(await this.questions.findPending(100));
  }

  @Post('questions/:id/answer')
  @ApiOperation({ summary: 'پاسخ به سوال (و تأیید خودکار)' })
  async answerQuestion(@Param('id') id: string, @Body() dto: AnswerQuestionDto) {
    return toApiSuccess(await this.questions.answer(id, dto.answer));
  }

  @Delete('questions/:id')
  @ApiOperation({ summary: 'حذف سوال' })
  async deleteQuestion(@Param('id') id: string) {
    await this.questions.delete(id);
    return toApiSuccess({ deleted: true });
  }
}

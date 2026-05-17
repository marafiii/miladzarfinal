import { Module } from '@nestjs/common';
import { REVIEW_REPOSITORY, ReviewRepository } from '../../domain/repositories/review.repository.js';
import { QUESTION_REPOSITORY, QuestionRepository } from '../../domain/repositories/question.repository.js';
import { ReviewClientController } from '../../presentation/controllers/v1/review-client.controller.js';
import { ReviewInternalController } from '../../presentation/controllers/internal/review-internal.controller.js';

@Module({
  providers: [
    { provide: REVIEW_REPOSITORY,   useClass: ReviewRepository },
    { provide: QUESTION_REPOSITORY, useClass: QuestionRepository },
  ],
  controllers: [ReviewClientController, ReviewInternalController],
  exports: [
    { provide: REVIEW_REPOSITORY,   useClass: ReviewRepository },
    { provide: QUESTION_REPOSITORY, useClass: QuestionRepository },
  ],
})
export class ReviewModule {}

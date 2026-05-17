import { IsEmail, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateReviewDto {
  @ApiProperty({ example: 'علی محمدی' }) @IsString() @MinLength(2) @MaxLength(100) authorName!: string;
  @ApiPropertyOptional({ example: 'ali@example.com' }) @IsOptional() @IsEmail() authorEmail?: string;
  @ApiPropertyOptional({ example: 'خرید عالی بود' }) @IsOptional() @IsString() @MaxLength(200) title?: string;
  @ApiProperty({ example: 'انگشتر بسیار زیبا و ظریف. کیفیت طلا عالیه.' }) @IsString() @MinLength(10) @MaxLength(2000) body!: string;
  @ApiProperty({ minimum: 1, maximum: 5, example: 5 }) @IsInt() @Min(1) @Max(5) @Type(() => Number) rating!: number;
}

export class ApproveReviewDto {
  @ApiPropertyOptional({ example: 'ممنون از نظرتون 🙏' })
  @IsOptional() @IsString() @MaxLength(500)
  adminReply?: string;
}

export class CreateQuestionDto {
  @ApiProperty({ example: 'رضا احمدی' }) @IsString() @MinLength(2) authorName!: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() authorEmail?: string;
  @ApiProperty({ example: 'آیا این انگشتر قابل تنظیم اندازه است؟' }) @IsString() @MinLength(10) @MaxLength(500) question!: string;
}

export class AnswerQuestionDto {
  @ApiProperty({ example: 'بله، سایزبندی رایگان انجام می‌شود.' }) @IsString() @MinLength(5) @MaxLength(1000) answer!: string;
}

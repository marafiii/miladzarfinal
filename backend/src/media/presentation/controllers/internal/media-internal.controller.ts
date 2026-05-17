import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { DeleteMediaUsecase, UploadMediaUsecase } from '../../../application/use-cases/index.js';
import { UploadMediaDto } from '../../dtos/upload-media.dto.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';

const FIVE_MB = 5 * 1024 * 1024;

@ApiTags('media-internal')
@Controller('v1/internal/media')
export class MediaInternalController {
  constructor(
    private readonly uploadMedia: UploadMediaUsecase,
    private readonly deleteMedia: DeleteMediaUsecase,
  ) {}

  @Post('upload')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 20 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
        cb(null, allowed.includes(file.mimetype));
      },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'آپلود تصویر — پردازش به‌صورت async در صف انجام می‌شود' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'context', 'contextId'],
      properties: {
        file:      { type: 'string', format: 'binary' },
        context:   { type: 'string', enum: ['products', 'categories', 'collections'] },
        contextId: { type: 'string', format: 'uuid' },
        altText:   { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 202, description: 'آپلود انجام شد — پردازش در صف' })
  @ApiResponse({ status: 400, description: 'فرمت یا حجم نامعتبر' })
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: UploadMediaDto,
  ) {
    if (!file) {
      return toApiSuccess({ error: 'فایل ارسال نشد.' }, 400);
    }

    const media = await this.uploadMedia.execute(
      file.buffer,
      file.originalname,
      file.mimetype,
      file.size,
      dto.context,
      dto.contextId,
      dto.altText ?? null,
    );

    return toApiSuccess(
      {
        id:          media.id,
        status:      media.status,
        originalName: media.originalName,
        size:        media.size,
        message:     'تصویر آپلود شد. پردازش AVIF/WebP در حال انجام است.',
      },
      HttpStatus.ACCEPTED,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'حذف تصویر از MinIO و دیتابیس' })
  @ApiResponse({ status: 200, description: 'حذف شد' })
  async remove(@Param('id') id: string) {
    await this.deleteMedia.execute(id);
    return toApiSuccess({ deleted: true });
  }
}

import { Global, Module } from '@nestjs/common';
import { ImageProcessorService } from './image-processor.service.js';

@Global()
@Module({
  providers: [ImageProcessorService],
  exports:   [ImageProcessorService],
})
export class ImageProcessingModule {}

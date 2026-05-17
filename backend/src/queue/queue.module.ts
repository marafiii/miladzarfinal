import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ImageProcessingProcessor } from './processors/image-processing.processor.js';
import { QUEUE_IMAGE_PROCESSING } from './queue.constants.js';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject:  [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: parseInt(config.get<string>('REDIS_PORT', '6379')),
          password: config.get<string>('REDIS_PASSWORD'),
        },
      }),
    }),
    BullModule.registerQueue({ name: QUEUE_IMAGE_PROCESSING }),
  ],
  providers: [ImageProcessingProcessor],
  exports:   [BullModule],
})
export class QueueModule {}

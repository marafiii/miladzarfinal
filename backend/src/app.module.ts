import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/infrastructure/module/auth.module.js';
import { CategoryModule } from './category/infrastructure/module/category.module.js';
import { PrismaModule } from './shared/prisma/prisma.module.js';
import { StorageModule } from './storage/storage.module.js';
import { ImageProcessingModule } from './image-processing/image-processing.module.js';
import { QueueModule } from './queue/queue.module.js';
import { MediaModule } from './media/infrastructure/module/media.module.js';
import { DiscountModule } from './discount/infrastructure/module/discount.module.js';
import { AttributeModule } from './attribute/infrastructure/module/attribute.module.js';
import { BrandModule } from './brand/infrastructure/module/brand.module.js';
import { CollectionModule } from './collection/infrastructure/module/collection.module.js';
import { ProductModule } from './product/infrastructure/module/product.module.js';
import { GoldPriceModule } from './gold-price/infrastructure/module/gold-price.module.js';
import { ReviewModule } from './review/infrastructure/module/review.module.js';
import { UserModule } from './user/infrastructure/module/user.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        name: 'global',
        ttl: 60_000,
        limit: 60,
      },
      {
        name: 'otp',
        ttl: 600_000,
        limit: 5,
      },
    ]),
    PrismaModule,
    StorageModule,
    ImageProcessingModule,
    QueueModule,
    AuthModule,
    CategoryModule,
    MediaModule,
    DiscountModule,
    AttributeModule,
    BrandModule,
    CollectionModule,
    ProductModule,
    GoldPriceModule,
    ReviewModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}

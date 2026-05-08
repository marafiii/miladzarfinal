import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RegistrationModule } from './modules/registration/infrastructure/module/registration.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), RegistrationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

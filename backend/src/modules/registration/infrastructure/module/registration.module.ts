import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { USER_REPOSITORY } from '../../domain/interfaces/user-repository.interface.js';
import { OTP_VERIFICATION_REPOSITORY } from '../../domain/interfaces/otp-verification-repository.interface.js';
import { SMS_DRIVER } from '../../domain/interfaces/sms-driver.interface.js';
import {
  OtpVerificationRepository,
  UserRepository,
} from '../../domain/repositories/index.js';
import { RegisterWithCredentialsHandler } from '../../application/services/commands/register-with-credentials/register-with-credentials.handler.js';
import { SendRegistrationOtpHandler } from '../../application/services/commands/send-registration-otp/send-registration-otp.handler.js';
import { CompleteRegistrationWithPhoneHandler } from '../../application/services/commands/complete-registration-with-phone/complete-registration-with-phone.handler.js';
import { CheckPhoneAvailabilityHandler } from '../../application/services/queries/check-phone-availability/check-phone-availability.handler.js';
import {
  CheckPhoneAvailabilityUsecase,
  CompleteRegistrationWithPhoneUsecase,
  RegisterWithCredentialsUsecase,
  SendRegistrationOtpUsecase,
} from '../../application/use-cases/index.js';
import { RegistrationClientController } from '../../presentation/controllers/v1/registration-client.controller.js';
import { PrismaService } from '../services/prisma.service.js';
import { MellipayamakSmsDriver } from '../gateways/sms/mellipayamak-sms.driver.js';
import { StubSmsDriver } from '../gateways/sms/stub-sms.driver.js';

const commandHandlers = [
  RegisterWithCredentialsHandler,
  SendRegistrationOtpHandler,
  CompleteRegistrationWithPhoneHandler,
];
const queryHandlers = [CheckPhoneAvailabilityHandler];

@Module({
  imports: [CqrsModule],
  controllers: [RegistrationClientController],
  providers: [
    PrismaService,
    ...commandHandlers,
    ...queryHandlers,
    { provide: USER_REPOSITORY, useClass: UserRepository },
    {
      provide: OTP_VERIFICATION_REPOSITORY,
      useClass: OtpVerificationRepository,
    },
    {
      provide: SMS_DRIVER,
      useFactory: (config: ConfigService) => {
        const provider = config.get<string>('SMS_PROVIDER', 'STUB');
        if (provider === 'MELLIPAYAMAK') {
          return new MellipayamakSmsDriver(config);
        }
        if (provider === 'STUB') {
          return new StubSmsDriver();
        }
        throw new Error(
          `Unsupported SMS_PROVIDER "${provider}". Use STUB or MELLIPAYAMAK.`,
        );
      },
      inject: [ConfigService],
    },
    RegisterWithCredentialsUsecase,
    SendRegistrationOtpUsecase,
    CompleteRegistrationWithPhoneUsecase,
    CheckPhoneAvailabilityUsecase,
  ],
})
export class RegistrationModule {}

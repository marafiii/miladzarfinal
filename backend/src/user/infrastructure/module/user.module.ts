import { Module } from '@nestjs/common';
import { USER_PROFILE_REPOSITORY } from '../../domain/interfaces/user-profile-repository.interface.js';
import { UserProfileRepository } from '../../domain/repositories/user-profile.repository.js';
import { UserClientController } from '../../presentation/controllers/v1/user-client.controller.js';
import { UserInternalController } from '../../presentation/controllers/internal/user-internal.controller.js';

@Module({
  providers: [
    { provide: USER_PROFILE_REPOSITORY, useClass: UserProfileRepository },
  ],
  controllers: [UserClientController, UserInternalController],
  exports: [{ provide: USER_PROFILE_REPOSITORY, useClass: UserProfileRepository }],
})
export class UserModule {}

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import * as bcrypt from 'bcrypt';
import { Inject } from '@nestjs/common';
import {
  USER_PROFILE_REPOSITORY,
  type UserProfileRepositoryPort,
} from '../../../domain/interfaces/user-profile-repository.interface.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import {
  SubmitKycDto,
  UpdatePasswordDto,
  UpdateProfileDto,
} from '../../dtos/update-profile.dto.js';

@ApiTags('users')
@Controller('v1/client/users')
export class UserClientController {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly profiles: UserProfileRepositoryPort,
  ) {}

  @Get(':userId/profile')
  @ApiOperation({ summary: 'دریافت پروفایل کاربر' })
  async getProfile(@Param('userId') userId: string) {
    if (!(await this.profiles.userExists(userId))) {
      throw new NotFoundException('کاربر یافت نشد.');
    }
    const profile = await this.profiles.getOrCreateForUser(userId);
    return toApiSuccess(profile);
  }

  @Patch(':userId/profile')
  @ApiOperation({ summary: 'به‌روزرسانی پروفایل' })
  async updateProfile(
    @Param('userId') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    const profile = await this.profiles.update(userId, { ...dto });
    return toApiSuccess(profile);
  }

  @Post(':userId/kyc')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'ارسال مدارک KYC' })
  async submitKyc(@Param('userId') userId: string, @Body() dto: SubmitKycDto) {
    const profile = await this.profiles.update(userId, {
      nationalId: dto.nationalId,
      kycStatus: 'PENDING',
      documentStatus: 'PENDING',
    });
    return toApiSuccess(profile);
  }

  @Patch(':userId/password')
  @ApiOperation({ summary: 'تغییر رمز عبور' })
  async updatePassword(
    @Param('userId') userId: string,
    @Body() dto: UpdatePasswordDto,
  ) {
    const hash = await this.profiles.getUserPasswordHash(userId);
    if (!hash) {
      throw new UnauthorizedException('رمز عبور تنظیم نشده است.');
    }
    const ok = await bcrypt.compare(dto.currentPassword, hash);
    if (!ok) throw new UnauthorizedException('رمز فعلی اشتباه است.');
    const newHash = await bcrypt.hash(dto.newPassword, 10);
    await this.profiles.updatePassword(userId, newHash);
    return toApiSuccess({ updated: true });
  }
}

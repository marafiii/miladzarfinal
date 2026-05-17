import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Inject } from '@nestjs/common';
import {
  USER_PROFILE_REPOSITORY,
  type UserProfileRepositoryPort,
} from '../../../domain/interfaces/user-profile-repository.interface.js';
import { toApiSuccess } from '../../../../shared/mappers/api-response.mapper.js';
import { AdminUpdateUserDto } from '../../dtos/update-profile.dto.js';

@ApiTags('users-internal')
@Controller('v1/internal/users')
export class UserInternalController {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly profiles: UserProfileRepositoryPort,
  ) {}

  @Get()
  @ApiOperation({ summary: 'لیست کاربران برای پنل ادمین' })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'offset', required: false })
  @ApiQuery({ name: 'vip', required: false, type: Boolean })
  @ApiQuery({ name: 'active', required: false, type: Boolean })
  async list(
    @Query('limit') limit = '50',
    @Query('offset') offset = '0',
    @Query('vip') vip?: string,
    @Query('active') active?: string,
  ) {
    const result = await this.profiles.listForAdmin({
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
      vipOnly: vip === 'true',
      activeOnly: active === 'true',
    });
    return toApiSuccess(result);
  }

  @Patch(':userId')
  @ApiOperation({ summary: 'به‌روزرسانی وضعیت کاربر (VIP، مسدود، KYC)' })
  async update(@Param('userId') userId: string, @Body() dto: AdminUpdateUserDto) {
    const profile = await this.profiles.updateAdmin(userId, { ...dto });
    return toApiSuccess(profile);
  }
}

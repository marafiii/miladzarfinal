import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) firstName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) lastName?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() country?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() state?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() fullAddress?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() postalCode?: string;
  @ApiPropertyOptional({ enum: ['MALE', 'FEMALE', 'OTHER'] })
  @IsOptional()
  @IsEnum(['MALE', 'FEMALE', 'OTHER'])
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
}

export class SubmitKycDto {
  @ApiPropertyOptional() @IsString() nationalId!: string;
}

export class UpdatePasswordDto {
  @IsString() currentPassword!: string;
  @IsString() newPassword!: string;
}

export class AdminUpdateUserDto {
  @ApiPropertyOptional({ enum: ['ACTIVE', 'SUSPENDED', 'BLOCKED'] })
  @IsOptional()
  @IsEnum(['ACTIVE', 'SUSPENDED', 'BLOCKED'])
  accountStatus?: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED';

  @ApiPropertyOptional({ enum: ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'] })
  @IsOptional()
  @IsEnum(['BRONZE', 'SILVER', 'GOLD', 'PLATINUM'])
  vipLevel?: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';

  @ApiPropertyOptional()
  @IsOptional()
  @IsEnum(['NOT_SUBMITTED', 'PENDING', 'VERIFIED', 'REJECTED'])
  kycStatus?: 'NOT_SUBMITTED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
}

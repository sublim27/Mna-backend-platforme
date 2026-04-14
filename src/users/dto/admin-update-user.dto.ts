import { IsString, IsOptional, IsEmail, IsIn } from 'class-validator';

export class AdminUpdateUserDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsIn(['user', 'admin'])
  @IsOptional()
  role?: string;
}
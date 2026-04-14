import { Body, Controller, Delete, Get, Param, Put, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { AdminGuard } from '../common/guards/admin.guard';

@Controller('api/users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ─── My Profile ───────────────────────────────────────────

  @Get('me')
  async getProfile(@Req() req: Request) {
    console.log('COOKIESssss:sdasdasdasdasdasdasda');
    console.log('USER:', (req as any).user);
    const user = (req as any).user;
    return this.usersService.getProfile(user.id);
  }

  @Put('me')
  async updateProfile(@Req() req: Request, @Body() dto: UpdateProfileDto) {
    console.log('COOKIESssss:sdasdasdasdasdasdasda');
    console.log('USER:', (req as any).user);
    const user = (req as any).user;
    return this.usersService.updateProfile(user.id, dto);
  }

  // ─── Admin only ───────────────────────────────────────────

  @Get()
  @UseGuards(AdminGuard)
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Get(':id')
  @UseGuards(AdminGuard)
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  @Put(':id')
  @UseGuards(AdminGuard)
  async adminUpdateUser(@Param('id') id: string, @Body() dto: AdminUpdateUserDto) {
    return this.usersService.adminUpdateUser(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  async deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }
}
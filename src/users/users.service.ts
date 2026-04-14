import { Injectable, BadRequestException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { prisma } from '../prisma';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { hashPassword, verifyPassword } from 'better-auth/crypto';

@Injectable()
export class UsersService {

  // ─── My Profile ───────────────────────────────────────────

  async getProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    // 1. Handle Password Logic if newPassword is provided
    if (dto.newPassword) {
      if (dto.newPassword !== dto.confirmPassword) {
        throw new BadRequestException('Passwords do not match');
      }

      // Look for the credentials account
      const account = await prisma.account.findFirst({
        where: { userId, providerId: 'credential' },
      });

      if (account?.password) {
        // --- SCENARIO: STANDARD USER (Already has a password) ---
        if (!dto.oldPassword) {
          throw new BadRequestException('Current password is required to change your password');
        }

        const isValid = await verifyPassword({
          hash: account.password,
          password: dto.oldPassword,
        });

        if (!isValid) {
          throw new UnauthorizedException('Current password is incorrect');
        }
      } else {
        // --- SCENARIO: GOOGLE USER (No password yet) ---
        console.log('User is setting a password for the first time (OAuth Migration)');
      }

      // Hash and Save the new password
      const newHash = await hashPassword(dto.newPassword);

      if (account) {
        // Update existing credential account
        await prisma.account.update({
          where: { id: account.id },
          data: { password: newHash },
        });
      } else {
        // If no 'credential' account exists yet (pure Google user), create one
        await prisma.account.create({
          data: {
            userId,
            providerId: 'credential',
            accountId: userId,
            password: newHash,
          },
        });
      }
    }

    // 2. Handle Profile Data (Name/Image)
    const updateData: any = { updatedAt: new Date() };
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.image !== undefined) updateData.image = dto.image;

    return prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        updatedAt: true,
      },
    });
  }

  // ─── Admin ────────────────────────────────────────────────

  async getAllUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async adminUpdateUser(userId: string, dto: AdminUpdateUserDto) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return prisma.user.update({
      where: { id: userId },
      data: {
        ...(dto.name  && { name:  dto.name  }),
        ...(dto.email && { email: dto.email }),
        ...(dto.role  && { role:  dto.role  }),
        updatedAt: new Date(),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        updatedAt: true,
      },
    });
  }

  async deleteUser(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // delete related records first to avoid foreign key errors
    await prisma.session.deleteMany({ where: { userId } });
    await prisma.account.deleteMany({ where: { userId } });
    await prisma.user.delete({ where: { id: userId } });

    return { message: 'User deleted successfully' };
  }
}
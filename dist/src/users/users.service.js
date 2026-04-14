"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
const crypto_1 = require("better-auth/crypto");
let UsersService = class UsersService {
    async getProfile(userId) {
        return prisma_1.prisma.user.findUnique({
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
    async updateProfile(userId, dto) {
        if (dto.newPassword) {
            if (dto.newPassword !== dto.confirmPassword) {
                throw new common_1.BadRequestException('Passwords do not match');
            }
            const account = await prisma_1.prisma.account.findFirst({
                where: { userId, providerId: 'credential' },
            });
            if (account?.password) {
                if (!dto.oldPassword) {
                    throw new common_1.BadRequestException('Current password is required to change your password');
                }
                const isValid = await (0, crypto_1.verifyPassword)({
                    hash: account.password,
                    password: dto.oldPassword,
                });
                if (!isValid) {
                    throw new common_1.UnauthorizedException('Current password is incorrect');
                }
            }
            else {
                console.log('User is setting a password for the first time (OAuth Migration)');
            }
            const newHash = await (0, crypto_1.hashPassword)(dto.newPassword);
            if (account) {
                await prisma_1.prisma.account.update({
                    where: { id: account.id },
                    data: { password: newHash },
                });
            }
            else {
                await prisma_1.prisma.account.create({
                    data: {
                        userId,
                        providerId: 'credential',
                        accountId: userId,
                        password: newHash,
                    },
                });
            }
        }
        const updateData = { updatedAt: new Date() };
        if (dto.name !== undefined)
            updateData.name = dto.name;
        if (dto.image !== undefined)
            updateData.image = dto.image;
        return prisma_1.prisma.user.update({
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
    async getAllUsers() {
        return prisma_1.prisma.user.findMany({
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
    async getUserById(userId) {
        const user = await prisma_1.prisma.user.findUnique({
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
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async adminUpdateUser(userId, dto) {
        const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return prisma_1.prisma.user.update({
            where: { id: userId },
            data: {
                ...(dto.name && { name: dto.name }),
                ...(dto.email && { email: dto.email }),
                ...(dto.role && { role: dto.role }),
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
    async deleteUser(userId) {
        const user = await prisma_1.prisma.user.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        await prisma_1.prisma.session.deleteMany({ where: { userId } });
        await prisma_1.prisma.account.deleteMany({ where: { userId } });
        await prisma_1.prisma.user.delete({ where: { id: userId } });
        return { message: 'User deleted successfully' };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)()
], UsersService);
//# sourceMappingURL=users.service.js.map
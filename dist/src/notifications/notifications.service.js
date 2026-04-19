"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
let NotificationsService = class NotificationsService {
    async listForUser(userId, limit = 20, unreadOnly = false) {
        const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 100) : 20;
        return prisma_1.prisma.notification.findMany({
            where: {
                userId,
                ...(unreadOnly ? { isRead: false } : {}),
            },
            orderBy: { createdAt: 'desc' },
            take: safeLimit,
        });
    }
    async getUnreadCount(userId) {
        const count = await prisma_1.prisma.notification.count({
            where: {
                userId,
                isRead: false,
            },
        });
        return { count };
    }
    async markRead(userId, notificationId) {
        const existing = await prisma_1.prisma.notification.findFirst({
            where: { id: notificationId, userId },
            select: { id: true, isRead: true },
        });
        if (!existing) {
            throw new common_1.NotFoundException('Notification not found');
        }
        if (existing.isRead) {
            return prisma_1.prisma.notification.findUnique({ where: { id: notificationId } });
        }
        return prisma_1.prisma.notification.update({
            where: { id: notificationId },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
    }
    async markAllRead(userId) {
        const result = await prisma_1.prisma.notification.updateMany({
            where: { userId, isRead: false },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });
        return { updated: result.count };
    }
};
exports.NotificationsService = NotificationsService;
exports.NotificationsService = NotificationsService = __decorate([
    (0, common_1.Injectable)()
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map
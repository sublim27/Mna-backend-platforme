import type { Request } from 'express';
import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private readonly notificationsService;
    constructor(notificationsService: NotificationsService);
    list(req: Request, limit?: string, unreadOnly?: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        userId: string;
        metadata: import(".prisma/client/runtime/client").JsonValue | null;
        link: string | null;
        title: string;
        message: string;
        isRead: boolean;
        readAt: Date | null;
    }[]>;
    unreadCount(req: Request): Promise<{
        count: number;
    }>;
    markRead(req: Request, id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        userId: string;
        metadata: import(".prisma/client/runtime/client").JsonValue | null;
        link: string | null;
        title: string;
        message: string;
        isRead: boolean;
        readAt: Date | null;
    } | null>;
    markAllRead(req: Request): Promise<{
        updated: number;
    }>;
}

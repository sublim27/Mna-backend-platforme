export declare class NotificationsService {
    listForUser(userId: string, limit?: number, unreadOnly?: boolean): Promise<{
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
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
    markRead(userId: string, notificationId: string): Promise<{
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
    markAllRead(userId: string): Promise<{
        updated: number;
    }>;
}

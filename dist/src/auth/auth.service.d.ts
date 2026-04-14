import type { Request } from 'express';
export declare class AuthService {
    getSession(req: Request): Promise<{
        user: {
            email: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            emailVerified: boolean;
            name: string;
            image: string | null;
            role: string;
            banReason: string | null;
            banned: boolean;
            banExpires: Date | null;
        };
        session: {
            user: {
                email: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                emailVerified: boolean;
                name: string;
                image: string | null;
                role: string;
                banReason: string | null;
                banned: boolean;
                banExpires: Date | null;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            expiresAt: Date;
            token: string;
            ipAddress: string | null;
            userAgent: string | null;
        };
    } | null>;
}

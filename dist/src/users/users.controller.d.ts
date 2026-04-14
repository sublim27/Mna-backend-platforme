import type { Request } from 'express';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: Request): Promise<{
        email: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        image: string | null;
        role: string;
    } | null>;
    updateProfile(req: Request, dto: UpdateProfileDto): Promise<{
        email: string;
        id: string;
        updatedAt: Date;
        name: string;
        image: string | null;
        role: string;
    }>;
    getAllUsers(): Promise<{
        email: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        emailVerified: boolean;
        name: string;
        image: string | null;
        role: string;
    }[]>;
    getUserById(id: string): Promise<{
        email: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        emailVerified: boolean;
        name: string;
        image: string | null;
        role: string;
    }>;
    adminUpdateUser(id: string, dto: AdminUpdateUserDto): Promise<{
        email: string;
        id: string;
        updatedAt: Date;
        name: string;
        role: string;
    }>;
    deleteUser(id: string): Promise<{
        message: string;
    }>;
}

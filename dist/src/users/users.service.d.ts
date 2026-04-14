import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
export declare class UsersService {
    getProfile(userId: string): Promise<{
        email: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        image: string | null;
        role: string;
    } | null>;
    updateProfile(userId: string, dto: UpdateProfileDto): Promise<{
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
    getUserById(userId: string): Promise<{
        email: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        emailVerified: boolean;
        name: string;
        image: string | null;
        role: string;
    }>;
    adminUpdateUser(userId: string, dto: AdminUpdateUserDto): Promise<{
        email: string;
        id: string;
        updatedAt: Date;
        name: string;
        role: string;
    }>;
    deleteUser(userId: string): Promise<{
        message: string;
    }>;
}

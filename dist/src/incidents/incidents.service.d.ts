type CreateIncidentInput = {
    title: string;
    description: string;
    severity: string;
    assignedTo?: string;
};
export declare class IncidentsService {
    private readonly logger;
    create(input: CreateIncidentInput): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        severity: string;
        title: string;
        description: string;
        assignedTo: string | null;
    }>;
    findAll(filters?: {
        status?: string;
        severity?: string;
    }): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        severity: string;
        title: string;
        description: string;
        assignedTo: string | null;
    }[]>;
    findById(id: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        severity: string;
        title: string;
        description: string;
        assignedTo: string | null;
    }>;
    updateStatus(id: string, status: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        severity: string;
        title: string;
        description: string;
        assignedTo: string | null;
    }>;
    private notifyUsersByEmail;
    private createPersistentNotifications;
}
export {};

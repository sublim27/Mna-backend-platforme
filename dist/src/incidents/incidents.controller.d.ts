import { IncidentsService } from './incidents.service';
export declare class IncidentsController {
    private readonly incidentsService;
    constructor(incidentsService: IncidentsService);
    create(title: string, description: string, severity: string, assignedTo?: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        severity: string;
        title: string;
        description: string;
        assignedTo: string | null;
    }>;
    findAll(status?: string, severity?: string): Promise<{
        status: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        severity: string;
        title: string;
        description: string;
        assignedTo: string | null;
    }[]>;
    findOne(id: string): Promise<{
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
}

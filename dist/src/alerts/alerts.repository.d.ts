import { PrismaService } from '../prisma';
import { AlertsQueryDto, AlertResponse, AlertsListResponse } from './dto/alerts.dto';
export declare class AlertsRepository {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private extractCount;
    findAll(query: AlertsQueryDto): Promise<AlertsListResponse>;
    findById(id: string): Promise<AlertResponse | null>;
    updateStatus(id: string, updates: Partial<{
        status: string;
        assignee: string;
        notes: string;
    }>): Promise<AlertResponse | null>;
    getStats(clientId?: string): Promise<{
        total: number;
        critical: number;
        high: number;
        medium: number;
        low: number;
        info: number;
        new: number;
        investigating: number;
        resolved: number;
        false_positive: number;
    }>;
}

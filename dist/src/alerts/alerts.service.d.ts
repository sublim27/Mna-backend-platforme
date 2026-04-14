import { AlertsRepository } from './alerts.repository';
import { AlertsQueryDto, AlertsListResponse, AlertResponse, UpdateAlertStatusDto } from './dto/alerts.dto';
export declare class AlertsService {
    private readonly repo;
    constructor(repo: AlertsRepository);
    findAll(query: AlertsQueryDto): Promise<AlertsListResponse>;
    findById(id: string): Promise<AlertResponse>;
    updateStatus(id: string, dto: UpdateAlertStatusDto): Promise<AlertResponse>;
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

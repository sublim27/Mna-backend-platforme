import { AlertsService } from './alerts.service';
import { LogsService } from '../logs/logs.service';
import { AlertsQueryDto, UpdateAlertStatusDto } from './dto/alerts.dto';
export declare class AlertsController {
    private readonly alertsService;
    private readonly logsService;
    constructor(alertsService: AlertsService, logsService: LogsService);
    findAll(query: AlertsQueryDto): Promise<import("./dto/alerts.dto").AlertsListResponse>;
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
    searchLogs(q: string, limit?: string): Promise<import("../logs/logs.service").LogSearchResponse>;
    findOne(id: string): Promise<import("./dto/alerts.dto").AlertResponse>;
    getAlertLogs(id: string): Promise<import("../logs/logs.service").AlertLogsResponse>;
    updateStatus(id: string, dto: UpdateAlertStatusDto): Promise<import("./dto/alerts.dto").AlertResponse>;
}

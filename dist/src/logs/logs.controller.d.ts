import { LogsService } from './logs.service';
export declare class LogsController {
    private readonly logsService;
    constructor(logsService: LogsService);
    search(q: string, limit?: string): Promise<import("./logs.service").LogSearchResponse>;
    findByAlertId(alertId: string): Promise<import("./logs.service").AlertLogsResponse>;
}

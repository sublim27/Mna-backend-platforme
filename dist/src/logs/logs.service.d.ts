import { PrismaService } from '../prisma';
export interface LogEntry {
    id: string;
    timestamp: string;
    correlationType: 'trigger' | 'context' | 'related';
    agentId: string;
    agentName: string;
    agentIp: string;
    ruleId: string;
    ruleLevel: number;
    ruleDescription: string;
    ruleGroups: string[];
    decoder: string;
    location: string;
    data: Record<string, string>;
    fullLog: string;
    predecoder?: {
        program_name: string;
        timestamp: string;
        hostname: string;
    };
}
export interface AlertLogsResponse {
    alertId: string;
    totalLogs: number;
    summary: {
        trigger: LogEntry;
        context: LogEntry[];
        related: LogEntry[];
    };
    timeline: LogEntry[];
}
export interface LogSearchResponse {
    total: number;
    results: Array<{
        alertId: string;
        logId: string;
        timestamp: string;
        agentName: string;
        location: string;
        fullLog: string;
        highlight: string;
    }>;
}
export declare class LogsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findByAlertId(alertId: string): Promise<AlertLogsResponse>;
    search(q: string, limit?: number): Promise<LogSearchResponse>;
}

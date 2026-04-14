export declare class AlertsQueryDto {
    clientId?: string;
    severity?: string;
    status?: string;
    sourceType?: string;
    q?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    order?: 'asc' | 'desc';
}
export interface AlertResponse {
    id: string;
    title: string;
    description: string;
    timestamp: string;
    severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
    status: 'new' | 'investigating' | 'resolved' | 'false_positive';
    sourceType: 'firewall' | 'endpoint' | 'auth' | 'ids' | 'waf' | 'email' | 'cloud';
    riskScore: number;
    rule: string;
    firedtimes: number;
    tags: string[];
    sourceIp: string | null;
    destIp: string | null;
    geo: {
        country: string;
        city: string;
        lat: number;
        lon: number;
    } | null;
    mitre: string | null;
    agentId: string;
    agentName: string;
    location: string;
    decoder: string;
    clientId: string;
    assignee: string | null;
    compliance: {
        pci_dss: string[];
        gdpr: string[];
        nist_800_53: string[];
        hipaa: string[];
        tsc: string[];
    };
}
export interface AlertsListResponse {
    data: AlertResponse[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    aggregations: {
        bySeverity: Record<string, number>;
        byStatus: Record<string, number>;
        bySourceType: Record<string, number>;
        byClient: Record<string, number>;
    };
}
export declare class UpdateAlertStatusDto {
    status: 'new' | 'investigating' | 'resolved' | 'false_positive';
    assignee?: string;
    notes?: string;
}

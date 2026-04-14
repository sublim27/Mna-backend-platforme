export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type AlertStatus = 'new' | 'investigating' | 'resolved' | 'false_positive';
export type SourceType = 'firewall' | 'endpoint' | 'auth' | 'ids' | 'waf' | 'email' | 'cloud';
export interface ComplianceMap {
    pci_dss?: string[];
    gdpr?: string[];
    nist_800_53?: string[];
    hipaa?: string[];
    gpg13?: string[];
    tsc?: string[];
}
export interface MitreInfo {
    id: string[];
    tactic: string[];
    technique: string[];
}
export interface GeoLocation {
    city_name: string;
    country_name: string;
    country_iso_code: string;
    region_name: string;
    location: {
        lat: number;
        lon: number;
    };
}
export interface DecoderInfo {
    name: string;
    parent?: string;
}
export interface PredecoderInfo {
    program_name: string;
    timestamp: string;
    hostname: string;
}
export interface AlertDocument {
    id: string;
    timestamp: string;
    '@timestamp': string;
    rule: {
        id: string;
        level: number;
        description: string;
        groups: string[];
        firedtimes: number;
        mail: boolean;
        mitre?: MitreInfo;
        info?: string;
    } & ComplianceMap;
    agent: {
        id: string;
        name: string;
        ip: string;
    };
    manager: {
        name: string;
    };
    decoder: DecoderInfo;
    predecoder?: PredecoderInfo;
    data: Record<string, string>;
    GeoLocation?: GeoLocation;
    location: string;
    full_log: string;
    _soc: {
        clientId: string;
        status: AlertStatus;
        assignee: string | null;
        notes: string;
        escalated: boolean;
        createdAt: string;
        updatedAt: string;
    };
}
export interface LogDocument {
    id: string;
    timestamp: string;
    '@timestamp': string;
    agent: {
        id: string;
        name: string;
        ip: string;
    };
    manager: {
        name: string;
    };
    rule: {
        id: string;
        level: number;
        description: string;
        groups: string[];
        firedtimes: number;
        mail: boolean;
    };
    decoder: DecoderInfo;
    predecoder?: PredecoderInfo;
    data: Record<string, string>;
    location: string;
    full_log: string;
    _alert_correlation: {
        alert_id: string;
        correlation_type: 'trigger' | 'context' | 'related';
    };
}
declare function makeSevLabel(level: number): Severity;
declare function makeSourceType(groups: string[]): SourceType;
export declare const ALERTS_DB: AlertDocument[];
export declare const LOGS_DB: Map<string, LogDocument[]>;
export { makeSevLabel, makeSourceType };

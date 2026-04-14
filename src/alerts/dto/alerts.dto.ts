import { IsOptional, IsString, IsIn, IsNumber, Min } from 'class-validator';
import { Transform } from 'class-transformer';

export class AlertsQueryDto {
  @IsOptional() @IsString()
  clientId?: string;

  @IsOptional() @IsIn(['critical','high','medium','low','info'])
  severity?: string;

  @IsOptional() @IsIn(['new','investigating','resolved','false_positive'])
  status?: string;

  @IsOptional() @IsIn(['firewall','endpoint','auth','ids','waf','email','cloud'])
  sourceType?: string;

  @IsOptional() @IsString()
  q?: string;

  @IsOptional() @Transform(({ value }) => parseInt(value, 10)) @IsNumber() @Min(1)
  page?: number = 1;

  @IsOptional() @Transform(({ value }) => parseInt(value, 10)) @IsNumber() @Min(1)
  limit?: number = 25;

  @IsOptional() @IsIn(['timestamp','severity','status'])
  sortBy?: string = 'timestamp';

  @IsOptional() @IsIn(['asc','desc'])
  order?: 'asc' | 'desc' = 'desc';
}

export interface AlertResponse {
  // ── Identity
  id:          string;
  title:       string;
  description: string;
  timestamp:   string;

  // ── Classification
  severity:   'critical' | 'high' | 'medium' | 'low' | 'info';
  status:     'new' | 'investigating' | 'resolved' | 'false_positive';
  sourceType: 'firewall' | 'endpoint' | 'auth' | 'ids' | 'waf' | 'email' | 'cloud';
  riskScore:  number;

  // ── Rule
  rule:       string;
  firedtimes: number;
  tags:       string[];   // rule.groups from Wazuh

  // ── Network  (null when not applicable — e.g. FIM alerts have no IPs)
  sourceIp: string | null;
  destIp:   string | null;
  geo: {
    country: string;
    city:    string;
    lat:     number;
    lon:     number;
  } | null;

  // ── MITRE  (null when the rule has no MITRE mapping)
  mitre: string | null;

  // ── Agent / source
  agentId:   string;
  agentName: string;
  location:  string;
  decoder:   string;

  // ── SOC workflow
  clientId: string;
  assignee: string | null;

  // ── Compliance mappings  (empty arrays when not mapped)
  compliance: {
    pci_dss:     string[];
    gdpr:        string[];
    nist_800_53: string[];
    hipaa:       string[];
    tsc:         string[];
  };
}

export interface AlertsListResponse {
  data:       AlertResponse[];
  pagination: {
    page:       number;
    limit:      number;
    total:      number;
    totalPages: number;
  };
  aggregations: {
    bySeverity:   Record<string, number>;
    byStatus:     Record<string, number>;
    bySourceType: Record<string, number>;
    byClient:     Record<string, number>;
  };
}

export class UpdateAlertStatusDto {
  @IsIn(['new','investigating','resolved','false_positive'])
  status!: 'new' | 'investigating' | 'resolved' | 'false_positive';

  @IsOptional() @IsString()
  assignee?: string;

  @IsOptional() @IsString()
  notes?: string;
}
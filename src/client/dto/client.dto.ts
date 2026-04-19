import {
  IsString, IsEmail, IsOptional, IsIn,
  IsDateString, IsHexColor, MinLength,Matches,
} from 'class-validator';

// ── Slug helper (validated in service) ───────────────────────────────────────
// slug must be lowercase, alphanumeric + hyphens, e.g. "startup-x"

export class CreateClientDto {
  @IsString() @MinLength(2)
  name!: string;           // "Startup X"

  @IsString() @MinLength(2)
  shortName!: string;      // "Startup"

  @IsString()
  slug!: string;           // "startup-x" — becomes the clientId in alerts

  @IsString()
  industry!: string;

  @IsOptional() @IsString()
  siemTechnology?: string;

  @IsOptional() @IsHexColor()
  color?: string;          // defaults to #1AABBA

  // ── Contact
  @IsString()
  contactName!: string;

  @IsEmail()
  contactEmail!: string;

  @IsOptional() @IsString()
  contactPhone?: string;

  // ── Contract
  @IsIn(['trial', 'active', 'suspended', 'churned'])
  contractStatus!: string;

  @IsDateString()
  contractStart!: string;

  @IsOptional() @IsDateString()
  contractEnd?: string;

  // ── Network
  @Matches(/^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/)
  vpnCidr!: string;        // "10.10.5.0/24"
}

export class UpdateClientDto {
  @IsOptional() @IsString() @MinLength(2)
  name?: string;

  @IsOptional() @IsString() @MinLength(2)
  shortName?: string;

  @IsOptional() @IsString()
  industry?: string;

  @IsOptional() @IsString()
  siemTechnology?: string;

  @IsOptional() @IsHexColor()
  color?: string;

  @IsOptional() @IsString()
  contactName?: string;

  @IsOptional() @IsEmail()
  contactEmail?: string;

  @IsOptional() @IsString()
  contactPhone?: string;

  @IsOptional() @IsIn(['trial', 'active', 'suspended', 'churned'])
  contractStatus?: string;

  @IsOptional() @IsDateString()
  contractEnd?: string;

  @IsOptional() @Matches(/^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/)
  vpnCidr?: string;

  @IsOptional()
  isActive?: boolean;
}

// ── Response shapes ───────────────────────────────────────────────────────────

export interface ClientResponse {
  id:             string;
  slug:           string;
  name:           string;
  shortName:      string;
  industry:       string;
  siemTechnology: string;
  color:          string;
  contactName:    string;
  contactEmail:   string;
  contactPhone:   string | null;
  contractStatus: string;
  contractStart:  string;
  contractEnd:    string | null;
  kafkaTopic:     string;
  opensearchIndex:string;
  vpnCidr:        string;
  isActive:       boolean;
  createdAt:      string;
  updatedAt:      string;
  // live stats (joined from alerts aggregation)
  stats: {
    total:    number;
    critical: number;
    high:     number;
    open:     number;
  };
}

export interface ClientsListResponse {
  data:  ClientResponse[];
  total: number;
}

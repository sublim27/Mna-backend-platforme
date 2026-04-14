import { IsOptional, IsString, IsInt, IsObject, Min, Max } from 'class-validator';

// ─── PATCH /api/clients/:slug/manifests/fields ────────────────────────────────

export class UpdateManifestFieldsDto {
  // Pipeline topology
  @IsOptional() @IsString()
  vpnCidr?: string;

  @IsOptional() @IsString()
  kafkaBootstrap?: string;

  @IsOptional() @IsString()
  opensearchHost?: string;

  // FluentBit tuning
  @IsOptional() @IsString()
  memBufLimit?: string;       // e.g. "100MB"

  @IsOptional() @IsInt() @Min(1) @Max(60)
  refreshInterval?: number;  // seconds

  @IsOptional() @IsString()
  inputPath?: string;        // e.g. "/var/log/wazuh/alerts/alerts.json"

  // Kafka topic tuning
  @IsOptional() @IsInt() @Min(1) @Max(12)
  partitions?: number;

  @IsOptional() @IsInt() @Min(1) @Max(3)
  replicas?: number;

  @IsOptional() @IsString()
  retentionMs?: string;      // e.g. "604800000"

  // OpenSearch tuning
  @IsOptional() @IsInt() @Min(1) @Max(10)
  numberOfShards?: number;

  @IsOptional() @IsInt() @Min(0) @Max(5)
  numberOfReplicas?: number;

  @IsOptional() @IsString()
  refreshIntervalOs?: string; // e.g. "5s"
}

// ─── PATCH /api/clients/:slug/manifests/raw ───────────────────────────────────

export class UpdateRawManifestDto {
  @IsOptional() @IsString()
  namespace?: string;

  @IsOptional() @IsString()
  fluentbitConfigMap?: string;

  @IsOptional() @IsString()
  fluentbitDaemonSet?: string;

  @IsOptional() @IsString()
  kafkaTopic?: string;

  @IsOptional() @IsString()
  opensearchIndexTemplate?: string;
}
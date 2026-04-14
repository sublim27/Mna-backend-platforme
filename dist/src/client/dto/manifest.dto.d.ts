export declare class UpdateManifestFieldsDto {
    vpnCidr?: string;
    kafkaBootstrap?: string;
    opensearchHost?: string;
    memBufLimit?: string;
    refreshInterval?: number;
    inputPath?: string;
    partitions?: number;
    replicas?: number;
    retentionMs?: string;
    numberOfShards?: number;
    numberOfReplicas?: number;
    refreshIntervalOs?: string;
}
export declare class UpdateRawManifestDto {
    namespace?: string;
    fluentbitConfigMap?: string;
    fluentbitDaemonSet?: string;
    kafkaTopic?: string;
    opensearchIndexTemplate?: string;
}

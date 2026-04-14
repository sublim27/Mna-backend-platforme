export interface ManifestInput {
    slug: string;
    kafkaTopic: string;
    opensearchIndex: string;
    vpnCidr: string;
    kafkaBootstrap: string;
    opensearchHost: string;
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
export interface GeneratedManifests {
    namespace: string;
    fluentbitConfigMap: string;
    fluentbitDaemonSet: string;
    kafkaTopic: string;
    opensearchIndexTemplate: string;
}
export declare function generateManifests(input: ManifestInput): GeneratedManifests;
export declare function generateManifestBundle(input: ManifestInput): string;
export declare function resolveManifests(generated: GeneratedManifests, rawOverrides?: Record<string, string> | null): GeneratedManifests;

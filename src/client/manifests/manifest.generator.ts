/**
 * manifest.generator.ts
 * Generates Kubernetes manifests for a client's SIEM pipeline.
 * Supports field-level overrides and raw YAML overrides.
 */

export interface ManifestInput {
  slug:            string;
  kafkaTopic:      string;
  opensearchIndex: string;
  vpnCidr:         string;
  kafkaBootstrap:  string;
  opensearchHost:  string;
  // FluentBit overrides
  memBufLimit?:       string;   // e.g. "100MB"
  refreshInterval?:   number;   // seconds
  inputPath?:         string;   // e.g. "/var/log/wazuh/alerts/alerts.json"
  // Kafka overrides
  partitions?:        number;
  replicas?:          number;
  retentionMs?:       string;   // e.g. "604800000"
  // OpenSearch overrides
  numberOfShards?:    number;
  numberOfReplicas?:  number;
  refreshIntervalOs?: string;   // e.g. "5s"
}

export interface GeneratedManifests {
  namespace:               string;
  fluentbitConfigMap:      string;
  fluentbitDaemonSet:      string;
  kafkaTopic:              string;
  opensearchIndexTemplate: string;
}

// ─── 1. Namespace ─────────────────────────────────────────────────────────────

function namespaceManifest(slug: string): string {
  return `apiVersion: v1
kind: Namespace
metadata:
  name: siem-${slug}
  labels:
    app.kubernetes.io/managed-by: siem-platform
    siem.mn-advising.fr/client: ${slug}
`;
}

// ─── 2. FluentBit ConfigMap ───────────────────────────────────────────────────

function fluentbitConfigMap(input: ManifestInput): string {
  const { slug, kafkaTopic, kafkaBootstrap } = input;
  const memBufLimit     = input.memBufLimit     ?? '50MB';
  const refreshInterval = input.refreshInterval ?? 5;
  const inputPath       = input.inputPath       ?? '/var/log/wazuh/alerts/alerts.json';

  return `apiVersion: v1
kind: ConfigMap
metadata:
  name: fluentbit-config-${slug}
  namespace: siem-${slug}
  labels:
    siem.mn-advising.fr/client: ${slug}
data:
  fluent-bit.conf: |
    [SERVICE]
        Flush        5
        Daemon       Off
        Log_Level    info
        Parsers_File parsers.conf

    [INPUT]
        Name              tail
        Path              ${inputPath}
        Tag               wazuh.${slug}
        Parser            json
        Refresh_Interval  ${refreshInterval}
        Mem_Buf_Limit     ${memBufLimit}
        Skip_Long_Lines   On

    [FILTER]
        Name   record_modifier
        Match  wazuh.${slug}
        Record clientId ${slug}

    [FILTER]
        Name    grep
        Match   wazuh.${slug}
        Regex   clientId ${slug}

    [OUTPUT]
        Name        kafka
        Match       wazuh.${slug}
        Brokers     ${kafkaBootstrap}
        Topics      ${kafkaTopic}
        rdkafka.security.protocol PLAINTEXT
        rdkafka.compression.type  snappy

  parsers.conf: |
    [PARSER]
        Name        json
        Format      json
        Time_Key    timestamp
        Time_Format %Y-%m-%dT%H:%M:%S.%LZ
`;
}

// ─── 3. FluentBit DaemonSet ───────────────────────────────────────────────────

function fluentbitDaemonSet(slug: string): string {
  return `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: fluentbit-${slug}
  namespace: siem-${slug}
  labels:
    app: fluentbit-${slug}
    siem.mn-advising.fr/client: ${slug}
spec:
  selector:
    matchLabels:
      app: fluentbit-${slug}
  template:
    metadata:
      labels:
        app: fluentbit-${slug}
        siem.mn-advising.fr/client: ${slug}
    spec:
      serviceAccountName: fluentbit
      tolerations:
        - key: node-role.kubernetes.io/control-plane
          effect: NoSchedule
      containers:
        - name: fluentbit
          image: fluent/fluent-bit:2.2
          resources:
            requests:
              cpu:    50m
              memory: 64Mi
            limits:
              cpu:    200m
              memory: 256Mi
          volumeMounts:
            - name: config
              mountPath: /fluent-bit/etc/
            - name: varlog
              mountPath: /var/log
              readOnly: true
            - name: wazuh-alerts
              mountPath: /var/log/wazuh/alerts
              readOnly: true
      volumes:
        - name: config
          configMap:
            name: fluentbit-config-${slug}
        - name: varlog
          hostPath:
            path: /var/log
        - name: wazuh-alerts
          hostPath:
            path: /var/ossec/logs/alerts
`;
}

// ─── 4. Kafka Topic (Strimzi CR) ─────────────────────────────────────────────

function kafkaTopicManifest(input: ManifestInput): string {
  const { slug, kafkaTopic } = input;
  const partitions  = input.partitions  ?? 3;
  const replicas    = input.replicas    ?? 2;
  const retentionMs = input.retentionMs ?? '604800000';

  return `apiVersion: kafka.strimzi.io/v1beta2
kind: KafkaTopic
metadata:
  name: ${kafkaTopic}
  namespace: siem-infra
  labels:
    strimzi.io/cluster: siem-kafka
    siem.mn-advising.fr/client: ${slug}
spec:
  partitions: ${partitions}
  replicas:   ${replicas}
  config:
    retention.ms:        ${retentionMs}
    cleanup.policy:      delete
    compression.type:    snappy
    max.message.bytes:   "1048576"
`;
}

// ─── 5. OpenSearch Index Template Job ────────────────────────────────────────

function opensearchIndexTemplateJob(input: ManifestInput): string {
  const { slug, opensearchIndex, opensearchHost } = input;
  const pattern           = opensearchIndex.replace('-*', '');
  const numberOfShards    = input.numberOfShards    ?? 2;
  const numberOfReplicas  = input.numberOfReplicas  ?? 1;
  const refreshIntervalOs = input.refreshIntervalOs ?? '5s';

  return `apiVersion: batch/v1
kind: Job
metadata:
  name: opensearch-index-template-${slug}
  namespace: siem-${slug}
  labels:
    siem.mn-advising.fr/client: ${slug}
spec:
  ttlSecondsAfterFinished: 120
  template:
    spec:
      restartPolicy: OnFailure
      containers:
        - name: create-index-template
          image: curlimages/curl:8.5.0
          command:
            - sh
            - -c
            - |
              curl -s -X PUT "http://${opensearchHost}/_index_template/siem-${slug}" \\
                -H "Content-Type: application/json" \\
                -d '{
                  "index_patterns": ["${pattern}-*"],
                  "template": {
                    "settings": {
                      "number_of_shards":   ${numberOfShards},
                      "number_of_replicas": ${numberOfReplicas},
                      "refresh_interval":   "${refreshIntervalOs}",
                      "index.lifecycle.name": "siem-alerts-policy"
                    },
                    "mappings": {
                      "properties": {
                        "clientId":    { "type": "keyword" },
                        "severity":    { "type": "keyword" },
                        "status":      { "type": "keyword" },
                        "sourceType":  { "type": "keyword" },
                        "timestamp":   { "type": "date"    },
                        "srcIp":       { "type": "ip"      },
                        "dstIp":       { "type": "ip"      },
                        "ruleLevel":   { "type": "integer" },
                        "ruleId":      { "type": "keyword" },
                        "agentId":     { "type": "keyword" },
                        "agentName":   { "type": "keyword" },
                        "fullLog":     { "type": "text"    },
                        "geo": {
                          "properties": {
                            "location": { "type": "geo_point" }
                          }
                        }
                      }
                    }
                  },
                  "priority": 100
                }'
`;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function generateManifests(input: ManifestInput): GeneratedManifests {
  return {
    namespace:               namespaceManifest(input.slug),
    fluentbitConfigMap:      fluentbitConfigMap(input),
    fluentbitDaemonSet:      fluentbitDaemonSet(input.slug),
    kafkaTopic:              kafkaTopicManifest(input),
    opensearchIndexTemplate: opensearchIndexTemplateJob(input),
  };
}

export function generateManifestBundle(input: ManifestInput): string {
  const m = generateManifests(input);
  return [
    `# ════════════════════════════════════════════════════`,
    `# SIEM Pipeline Manifests — Client: ${input.slug}`,
    `# Generated: ${new Date().toISOString()}`,
    `# Apply with: kubectl apply -f ${input.slug}-manifests.yaml`,
    `# ════════════════════════════════════════════════════`,
    '---', m.namespace,
    '---', m.fluentbitConfigMap,
    '---', m.fluentbitDaemonSet,
    '---', m.kafkaTopic,
    '---', m.opensearchIndexTemplate,
  ].join('\n');
}

/**
 * Merges raw overrides on top of generated manifests.
 * Raw YAML wins over generated when both exist.
 */
export function resolveManifests(
  generated: GeneratedManifests,
  rawOverrides?: Record<string, string> | null,
): GeneratedManifests {
  if (!rawOverrides) return generated;
  return {
    namespace:               rawOverrides['namespace']               ?? generated.namespace,
    fluentbitConfigMap:      rawOverrides['fluentbitConfigMap']      ?? generated.fluentbitConfigMap,
    fluentbitDaemonSet:      rawOverrides['fluentbitDaemonSet']      ?? generated.fluentbitDaemonSet,
    kafkaTopic:              rawOverrides['kafkaTopic']              ?? generated.kafkaTopic,
    opensearchIndexTemplate: rawOverrides['opensearchIndexTemplate'] ?? generated.opensearchIndexTemplate,
  };
}
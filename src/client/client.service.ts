import { Injectable, NotFoundException } from '@nestjs/common';
import { ClientsRepository }  from './client.repository';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { UpdateManifestFieldsDto, UpdateRawManifestDto } from './dto/manifest.dto';
import { generateManifestBundle, generateManifests, resolveManifests, ManifestInput } from './manifests/manifest.generator';

@Injectable()
export class ClientsService {
  constructor(private readonly repo: ClientsRepository) {}

  create(dto: CreateClientDto) {
    return this.repo.create(dto);
  }

  findAll() {
    return this.repo.findAll();
  }

  async findBySlug(slug: string) {
    const client = await this.repo.findBySlug(slug);
    if (!client) throw new NotFoundException(`Client "${slug}" not found`);
    return client;
  }

  async update(slug: string, dto: UpdateClientDto) {
    await this.findBySlug(slug);
    return this.repo.update(slug, dto);
  }

  async remove(slug: string) {
    await this.findBySlug(slug);
    return this.repo.softDelete(slug);
  }

  async getStats(slug: string) {
    await this.findBySlug(slug);
    return this.repo.getStats(slug);
  }

  // ── Manifest helpers ────────────────────────────────────────────────────────

  private buildManifestInput(client: any, fieldOverrides?: any): ManifestInput {
    const fields = fieldOverrides ?? {};
    return {
      slug:             client.slug,
      kafkaTopic:       client.kafkaTopic,
      opensearchIndex:  client.opensearchIndex,
      vpnCidr:          fields.vpnCidr         ?? client.vpnCidr,
      kafkaBootstrap:   fields.kafkaBootstrap   ?? process.env.KAFKA_BOOTSTRAP  ?? 'kafka.siem-infra.svc.cluster.local:9092',
      opensearchHost:   fields.opensearchHost   ?? process.env.OPENSEARCH_HOST  ?? 'opensearch.siem-infra.svc.cluster.local:9200',
      memBufLimit:      fields.memBufLimit,
      refreshInterval:  fields.refreshInterval,
      inputPath:        fields.inputPath,
      partitions:       fields.partitions,
      replicas:         fields.replicas,
      retentionMs:      fields.retentionMs,
      numberOfShards:   fields.numberOfShards,
      numberOfReplicas: fields.numberOfReplicas,
      refreshIntervalOs: fields.refreshIntervalOs,
    };
  }

  // ── GET manifests (raw overrides win over generated) ───────────────────────

  async getManifests(slug: string) {
    const client    = await this.findBySlug(slug);
    const input     = this.buildManifestInput(client, client.manifestFields);
    const generated = generateManifests(input);
    return resolveManifests(generated, client.rawManifests as any);
  }

  // ── PATCH /manifests/fields ────────────────────────────────────────────────

  async updateManifestFields(slug: string, dto: UpdateManifestFieldsDto) {
    const client   = await this.findBySlug(slug);
    const existing = (client.manifestFields as any) ?? {};
    const merged   = { ...existing, ...dto };
    await this.repo.updateManifestFields(slug, merged);
    // Return freshly generated manifests with new fields
    const input     = this.buildManifestInput(client, merged);
    const generated = generateManifests(input);
    return resolveManifests(generated, client.rawManifests as any);
  }

  // ── PATCH /manifests/raw ───────────────────────────────────────────────────

  async updateRawManifests(slug: string, dto: UpdateRawManifestDto) {
    const client   = await this.findBySlug(slug);
    const existing = (client.rawManifests as any) ?? {};
    // Only override keys that were provided
    const merged   = { ...existing, ...Object.fromEntries(
      Object.entries(dto).filter(([, v]) => v !== undefined)
    )};
    await this.repo.updateRawManifests(slug, merged);
    const input     = this.buildManifestInput(client, client.manifestFields);
    const generated = generateManifests(input);
    return resolveManifests(generated, merged);
  }

  // ── DELETE /manifests/raw — reset to generated ────────────────────────────

  async resetRawManifests(slug: string) {
    await this.findBySlug(slug);
    await this.repo.updateRawManifests(slug, null);
    return { message: `Raw overrides cleared for "${slug}". Manifests are now fully generated.` };
  }

  // ── GET bundle ─────────────────────────────────────────────────────────────

  async getManifestBundle(slug: string): Promise<string> {
    const client = await this.findBySlug(slug);
    const input  = this.buildManifestInput(client, client.manifestFields);
    return generateManifestBundle(input);
  }

  // ── DEPLOY endpoints (mocked — swap for real kubectl at work) ──────────────

  async deploy(slug: string) {
    await this.findBySlug(slug);
    await this.repo.updateDeployStatus(slug, 'deployed');
    // TODO at work: execa('kubectl', ['apply', '-f', bundlePath])
    return {
      status:  'deployed',
      message: `Pipeline for "${slug}" deployed successfully (mocked).`,
      details: {
        namespace:       `siem-${slug}`,
        daemonset:       `fluentbit-${slug}`,
        kafkaTopic:      `wazuh-alerts-${slug}`,
        opensearchIndex: `wazuh-alerts-${slug}-*`,
      },
    };
  }

  async undeploy(slug: string) {
    await this.findBySlug(slug);
    await this.repo.updateDeployStatus(slug, 'not_deployed');
    // TODO at work: execa('kubectl', ['delete', 'namespace', `siem-${slug}`])
    return {
      status:  'not_deployed',
      message: `Namespace siem-${slug} deleted (mocked).`,
    };
  }

  async restartDeployment(slug: string) {
    await this.findBySlug(slug);
    // TODO at work: execa('kubectl', ['rollout', 'restart', 'daemonset', `fluentbit-${slug}`, '-n', `siem-${slug}`])
    return {
      status:  'restarting',
      message: `DaemonSet fluentbit-${slug} rollout restart triggered (mocked).`,
    };
  }

  async getDeployStatus(slug: string) {
    const client = await this.findBySlug(slug);
    // TODO at work: run kubectl get pods -n siem-${slug} and parse output
    return {
      deployStatus: client.deployStatus,
      deployedAt:   client.deployedAt,
      namespace:    `siem-${slug}`,
      // Mocked pod status
      pods: client.deployStatus === 'deployed' ? [
        { name: `fluentbit-${slug}-abc12`, status: 'Running', ready: true,  restarts: 0 },
        { name: `fluentbit-${slug}-def34`, status: 'Running', ready: true,  restarts: 1 },
      ] : [],
    };
  }
}
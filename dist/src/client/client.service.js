"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientsService = void 0;
const common_1 = require("@nestjs/common");
const client_repository_1 = require("./client.repository");
const manifest_generator_1 = require("./manifests/manifest.generator");
let ClientsService = class ClientsService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    create(dto) {
        return this.repo.create(dto);
    }
    findAll() {
        return this.repo.findAll();
    }
    async findBySlug(slug) {
        const client = await this.repo.findBySlug(slug);
        if (!client)
            throw new common_1.NotFoundException(`Client "${slug}" not found`);
        return client;
    }
    async update(slug, dto) {
        await this.findBySlug(slug);
        return this.repo.update(slug, dto);
    }
    async remove(slug) {
        await this.findBySlug(slug);
        return this.repo.softDelete(slug);
    }
    async getStats(slug) {
        await this.findBySlug(slug);
        return this.repo.getStats(slug);
    }
    buildManifestInput(client, fieldOverrides) {
        const fields = fieldOverrides ?? {};
        return {
            slug: client.slug,
            kafkaTopic: client.kafkaTopic,
            opensearchIndex: client.opensearchIndex,
            vpnCidr: fields.vpnCidr ?? client.vpnCidr,
            kafkaBootstrap: fields.kafkaBootstrap ?? process.env.KAFKA_BOOTSTRAP ?? 'kafka.siem-infra.svc.cluster.local:9092',
            opensearchHost: fields.opensearchHost ?? process.env.OPENSEARCH_HOST ?? 'opensearch.siem-infra.svc.cluster.local:9200',
            memBufLimit: fields.memBufLimit,
            refreshInterval: fields.refreshInterval,
            inputPath: fields.inputPath,
            partitions: fields.partitions,
            replicas: fields.replicas,
            retentionMs: fields.retentionMs,
            numberOfShards: fields.numberOfShards,
            numberOfReplicas: fields.numberOfReplicas,
            refreshIntervalOs: fields.refreshIntervalOs,
        };
    }
    async getManifests(slug) {
        const client = await this.findBySlug(slug);
        const input = this.buildManifestInput(client, client.manifestFields);
        const generated = (0, manifest_generator_1.generateManifests)(input);
        return (0, manifest_generator_1.resolveManifests)(generated, client.rawManifests);
    }
    async updateManifestFields(slug, dto) {
        const client = await this.findBySlug(slug);
        const existing = client.manifestFields ?? {};
        const merged = { ...existing, ...dto };
        await this.repo.updateManifestFields(slug, merged);
        const input = this.buildManifestInput(client, merged);
        const generated = (0, manifest_generator_1.generateManifests)(input);
        return (0, manifest_generator_1.resolveManifests)(generated, client.rawManifests);
    }
    async updateRawManifests(slug, dto) {
        const client = await this.findBySlug(slug);
        const existing = client.rawManifests ?? {};
        const merged = { ...existing, ...Object.fromEntries(Object.entries(dto).filter(([, v]) => v !== undefined)) };
        await this.repo.updateRawManifests(slug, merged);
        const input = this.buildManifestInput(client, client.manifestFields);
        const generated = (0, manifest_generator_1.generateManifests)(input);
        return (0, manifest_generator_1.resolveManifests)(generated, merged);
    }
    async resetRawManifests(slug) {
        await this.findBySlug(slug);
        await this.repo.updateRawManifests(slug, null);
        return { message: `Raw overrides cleared for "${slug}". Manifests are now fully generated.` };
    }
    async getManifestBundle(slug) {
        const client = await this.findBySlug(slug);
        const input = this.buildManifestInput(client, client.manifestFields);
        return (0, manifest_generator_1.generateManifestBundle)(input);
    }
    async deploy(slug) {
        await this.findBySlug(slug);
        await this.repo.updateDeployStatus(slug, 'deployed');
        return {
            status: 'deployed',
            message: `Pipeline for "${slug}" deployed successfully (mocked).`,
            details: {
                namespace: `siem-${slug}`,
                daemonset: `fluentbit-${slug}`,
                kafkaTopic: `wazuh-alerts-${slug}`,
                opensearchIndex: `wazuh-alerts-${slug}-*`,
            },
        };
    }
    async undeploy(slug) {
        await this.findBySlug(slug);
        await this.repo.updateDeployStatus(slug, 'not_deployed');
        return {
            status: 'not_deployed',
            message: `Namespace siem-${slug} deleted (mocked).`,
        };
    }
    async restartDeployment(slug) {
        await this.findBySlug(slug);
        return {
            status: 'restarting',
            message: `DaemonSet fluentbit-${slug} rollout restart triggered (mocked).`,
        };
    }
    async getDeployStatus(slug) {
        const client = await this.findBySlug(slug);
        return {
            deployStatus: client.deployStatus,
            deployedAt: client.deployedAt,
            namespace: `siem-${slug}`,
            pods: client.deployStatus === 'deployed' ? [
                { name: `fluentbit-${slug}-abc12`, status: 'Running', ready: true, restarts: 0 },
                { name: `fluentbit-${slug}-def34`, status: 'Running', ready: true, restarts: 1 },
            ] : [],
        };
    }
};
exports.ClientsService = ClientsService;
exports.ClientsService = ClientsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [client_repository_1.ClientsRepository])
], ClientsService);
//# sourceMappingURL=client.service.js.map
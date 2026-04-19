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
exports.ClientsRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
let ClientsRepository = class ClientsRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    buildPipelineConfig(slug, vpnCidr) {
        const kafkaTopic = `wazuh-alerts-${slug}`;
        const opensearchIndex = `wazuh-alerts-${slug}-*`;
        const fluentbitConfig = {
            input: { name: 'tail', path: '/var/log/wazuh/alerts/alerts.json', tag: `wazuh.${slug}`, mem_buf_limit: '50MB', refresh_interval: 5 },
            filters: [
                { name: 'record_modifier', record: { clientId: slug } },
                { name: 'grep', regex: { clientId: slug } },
            ],
            output: { name: 'kafka', brokers: '${KAFKA_BOOTSTRAP}', topics: kafkaTopic },
        };
        return { kafkaTopic, opensearchIndex, fluentbitConfig };
    }
    slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    validateSlug(slug) {
        if (!this.slugRegex.test(slug))
            throw new common_1.ConflictException(`Slug "${slug}" is invalid. Use lowercase letters, numbers, and hyphens only.`);
    }
    async create(dto) {
        this.validateSlug(dto.slug);
        const existing = await this.prisma.client.findUnique({ where: { slug: dto.slug } });
        if (existing)
            throw new common_1.ConflictException(`Client with slug "${dto.slug}" already exists.`);
        const { kafkaTopic, opensearchIndex, fluentbitConfig } = this.buildPipelineConfig(dto.slug, dto.vpnCidr);
        return this.prisma.client.create({
            data: {
                slug: dto.slug,
                name: dto.name,
                shortName: dto.shortName,
                industry: dto.industry,
                siemTechnology: dto.siemTechnology ?? 'Wazuh',
                color: dto.color ?? '#1AABBA',
                contactName: dto.contactName,
                contactEmail: dto.contactEmail,
                contactPhone: dto.contactPhone,
                contractStatus: dto.contractStatus,
                contractStart: new Date(dto.contractStart),
                contractEnd: dto.contractEnd ? new Date(dto.contractEnd) : null,
                vpnCidr: dto.vpnCidr,
                kafkaTopic,
                opensearchIndex,
                fluentbitConfig,
                deployStatus: 'not_deployed',
            },
        });
    }
    async findAll() {
        const clients = await this.prisma.client.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' },
        });
        const stats = await this.prisma.alert.groupBy({
            by: ['clientId', 'severity', 'status'],
            _count: { _all: true },
        });
        return clients.map(c => {
            const clientStats = stats.filter(s => s.clientId === c.slug);
            return {
                ...c,
                stats: {
                    total: clientStats.reduce((acc, s) => acc + s._count._all, 0),
                    critical: clientStats.filter(s => s.severity === 'critical').reduce((acc, s) => acc + s._count._all, 0),
                    high: clientStats.filter(s => s.severity === 'high').reduce((acc, s) => acc + s._count._all, 0),
                    open: clientStats.filter(s => s.status === 'new' || s.status === 'investigating').reduce((acc, s) => acc + s._count._all, 0),
                },
            };
        });
    }
    async findBySlug(slug) {
        return this.prisma.client.findUnique({ where: { slug } });
    }
    async update(slug, dto) {
        return this.prisma.client.update({
            where: { slug },
            data: {
                ...dto,
                contractStatus: dto.contractStatus,
                contractEnd: dto.contractEnd ? new Date(dto.contractEnd) : undefined,
            },
        });
    }
    async softDelete(slug) {
        return this.prisma.client.update({
            where: { slug },
            data: { isActive: false, contractStatus: 'churned' },
        });
    }
    async getStats(slug) {
        const [bySeverity, byStatus] = await Promise.all([
            this.prisma.alert.groupBy({ by: ['severity'], where: { clientId: slug }, _count: { _all: true } }),
            this.prisma.alert.groupBy({ by: ['status'], where: { clientId: slug }, _count: { _all: true } }),
        ]);
        return {
            bySeverity: Object.fromEntries(bySeverity.map(r => [r.severity, r._count._all])),
            byStatus: Object.fromEntries(byStatus.map(r => [r.status, r._count._all])),
            total: bySeverity.reduce((acc, r) => acc + r._count._all, 0),
        };
    }
    async updateManifestFields(slug, fields) {
        return this.prisma.client.update({
            where: { slug },
            data: { manifestFields: fields },
        });
    }
    async updateRawManifests(slug, raw) {
        return this.prisma.client.update({
            where: { slug },
            data: { rawManifests: raw ?? undefined },
        });
    }
    async updateDeployStatus(slug, status) {
        return this.prisma.client.update({
            where: { slug },
            data: {
                deployStatus: status,
                deployedAt: status === 'deployed' ? new Date() : undefined,
            },
        });
    }
};
exports.ClientsRepository = ClientsRepository;
exports.ClientsRepository = ClientsRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_1.PrismaService])
], ClientsRepository);
//# sourceMappingURL=client.repository.js.map
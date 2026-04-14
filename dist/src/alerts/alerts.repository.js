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
exports.AlertsRepository = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
function toAlertResponse(row) {
    return {
        id: row.id,
        title: row.ruleDescription,
        description: buildDescription(row),
        severity: row.severity,
        status: row.status,
        sourceType: row.sourceType,
        clientId: row.clientId,
        rule: `[${row.ruleId}] ${row.ruleDescription}`,
        sourceIp: row.srcIp,
        destIp: row.dstIp,
        timestamp: row.timestamp.toISOString(),
        assignee: row.assignee,
        mitre: row.mitreTechniqueId ?? null,
        riskScore: row.ruleLevel * 6,
        geo: row.geoLat != null
            ? {
                country: row.geoCountryIsoCode,
                city: row.geoCityName,
                lat: row.geoLat,
                lon: row.geoLon,
            }
            : null,
        tags: row.ruleGroups,
        firedtimes: row.ruleFiredtimes,
        location: row.location,
        agentName: row.agentName,
        agentId: row.agentId,
        decoder: row.decoderName,
        compliance: {
            pci_dss: row.compliancePciDss,
            gdpr: row.complianceGdpr,
            nist_800_53: row.complianceNist80053,
            hipaa: row.complianceHipaa,
            tsc: row.complianceTsc,
        },
    };
}
function buildDescription(row) {
    const src = row.srcIp ? `${row.srcIp}:${row.srcPort ?? '?'}` : 'unknown source';
    const dst = row.dstIp ? `${row.dstIp}:${row.dstPort ?? '?'}` : 'unknown dest';
    const mitre = row.mitreTechniqueId
        ? ` MITRE ${row.mitreTechniqueId} — ${row.mitreTactic}.`
        : '';
    return `${row.ruleDescription}. ${src} → ${dst}. Agent: ${row.agentName}.${mitre}`;
}
const SEV_LEVEL_RANGES = {
    critical: { gte: 15, lte: 15 },
    high: { gte: 10, lte: 14 },
    medium: { gte: 7, lte: 9 },
    low: { gte: 4, lte: 6 },
    info: { gte: 0, lte: 3 },
};
let AlertsRepository = class AlertsRepository {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    extractCount(count) {
        return typeof count === 'number' ? count : 0;
    }
    async findAll(query) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 25;
        const skip = (page - 1) * limit;
        const where = {};
        if (query.clientId)
            where.clientId = query.clientId;
        if (query.status)
            where.status = query.status;
        if (query.sourceType)
            where.sourceType = query.sourceType;
        if (query.severity) {
            where.severity = query.severity;
        }
        if (query.q) {
            const q = query.q;
            where.OR = [
                { ruleDescription: { contains: q, mode: 'insensitive' } },
                { srcIp: { contains: q } },
                { id: { contains: q } },
                { fullLog: { contains: q, mode: 'insensitive' } },
                { agentName: { contains: q, mode: 'insensitive' } },
            ];
        }
        const dir = query.order === 'asc' ? 'asc' : 'desc';
        const orderBy = query.sortBy === 'severity' ? { ruleLevel: dir } :
            query.sortBy === 'status' ? { status: dir } :
                { timestamp: dir };
        const [total, rows] = await this.prisma.$transaction([
            this.prisma.alert.count({ where }),
            this.prisma.alert.findMany({ where, orderBy, skip, take: limit }),
        ]);
        const [bySev, byStatus, bySource, byClient] = await Promise.all([
            this.prisma.alert.groupBy({
                by: ['severity'],
                where,
                _count: true,
                orderBy: { severity: 'asc' },
            }),
            this.prisma.alert.groupBy({
                by: ['status'],
                where,
                _count: true,
                orderBy: { status: 'asc' },
            }),
            this.prisma.alert.groupBy({
                by: ['sourceType'],
                where,
                _count: true,
                orderBy: { sourceType: 'asc' },
            }),
            this.prisma.alert.groupBy({
                by: ['clientId'],
                where,
                _count: true,
                orderBy: { clientId: 'asc' },
            }),
        ]);
        return {
            data: rows.map(toAlertResponse),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
            aggregations: {
                bySeverity: Object.fromEntries(bySev.map(r => [r.severity, this.extractCount(r._count)])),
                byStatus: Object.fromEntries(byStatus.map(r => [r.status, this.extractCount(r._count)])),
                bySourceType: Object.fromEntries(bySource.map(r => [r.sourceType, this.extractCount(r._count)])),
                byClient: Object.fromEntries(byClient.map(r => [r.clientId, this.extractCount(r._count)])),
            },
        };
    }
    async findById(id) {
        const row = await this.prisma.alert.findUnique({ where: { id } });
        return row ? toAlertResponse(row) : null;
    }
    async updateStatus(id, updates) {
        try {
            const row = await this.prisma.alert.update({
                where: { id },
                data: {
                    ...(updates.status != null && { status: updates.status }),
                    ...(updates.assignee != null && { assignee: updates.assignee }),
                    ...(updates.notes != null && { notes: updates.notes }),
                },
            });
            return toAlertResponse(row);
        }
        catch (e) {
            if (e?.code === 'P2025')
                return null;
            throw e;
        }
    }
    async getStats(clientId) {
        const where = clientId ? { clientId } : {};
        const [total, bySev, byStatus] = await this.prisma.$transaction([
            this.prisma.alert.count({ where }),
            this.prisma.alert.groupBy({
                by: ['severity'],
                where,
                _count: true,
                orderBy: { severity: 'asc' },
            }),
            this.prisma.alert.groupBy({
                by: ['status'],
                where,
                _count: true,
                orderBy: { status: 'asc' },
            }),
        ]);
        const sev = Object.fromEntries(bySev.map(r => [r.severity, this.extractCount(r._count)]));
        const status = Object.fromEntries(byStatus.map(r => [r.status, this.extractCount(r._count)]));
        return {
            total,
            critical: (sev['critical'] ?? 0),
            high: (sev['high'] ?? 0),
            medium: (sev['medium'] ?? 0),
            low: (sev['low'] ?? 0),
            info: (sev['info'] ?? 0),
            new: (status['new'] ?? 0),
            investigating: (status['investigating'] ?? 0),
            resolved: (status['resolved'] ?? 0),
            false_positive: (status['false_positive'] ?? 0),
        };
    }
};
exports.AlertsRepository = AlertsRepository;
exports.AlertsRepository = AlertsRepository = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_1.PrismaService])
], AlertsRepository);
//# sourceMappingURL=alerts.repository.js.map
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
exports.LogsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
function toLogEntry(row) {
    return {
        id: row.id,
        timestamp: row.timestamp.toISOString(),
        correlationType: row.correlationType,
        agentId: row.agentId,
        agentName: row.agentName,
        agentIp: row.agentIp,
        ruleId: row.ruleId,
        ruleLevel: row.ruleLevel,
        ruleDescription: row.ruleDescription,
        ruleGroups: row.ruleGroups,
        decoder: row.decoderName,
        location: row.location,
        data: row.data,
        fullLog: row.fullLog,
        predecoder: row.predecoderProgramName
            ? {
                program_name: row.predecoderProgramName,
                timestamp: row.predecoderTimestamp,
                hostname: row.predecoderHostname,
            }
            : undefined,
    };
}
function buildHighlight(fullLog, needle) {
    const idx = fullLog.toLowerCase().indexOf(needle.toLowerCase());
    const start = Math.max(0, idx - 40);
    return idx >= 0
        ? fullLog.slice(start, start + 120)
        : fullLog.slice(0, 120);
}
let LogsService = class LogsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByAlertId(alertId) {
        const alert = await this.prisma.alert.findUnique({
            where: { id: alertId },
            select: { id: true },
        });
        if (!alert)
            throw new common_1.NotFoundException(`Alert ${alertId} not found`);
        const rows = await this.prisma.log.findMany({
            where: { alertId },
            orderBy: { timestamp: 'asc' },
        });
        if (rows.length === 0) {
            throw new common_1.NotFoundException(`No logs found for alert ${alertId}`);
        }
        const entries = rows.map(toLogEntry);
        const triggerEntry = entries.find(e => e.correlationType === 'trigger');
        if (!triggerEntry) {
            throw new common_1.NotFoundException(`Trigger log missing for alert ${alertId}`);
        }
        return {
            alertId,
            totalLogs: entries.length,
            summary: {
                trigger: triggerEntry,
                context: entries.filter(e => e.correlationType === 'context'),
                related: entries.filter(e => e.correlationType === 'related'),
            },
            timeline: entries,
        };
    }
    async search(q, limit = 50) {
        if (!q.trim())
            return { total: 0, results: [] };
        const rows = await this.prisma.log.findMany({
            where: {
                OR: [
                    { fullLog: { contains: q, mode: 'insensitive' } },
                    { ruleDescription: { contains: q, mode: 'insensitive' } },
                    { srcIp: { contains: q } },
                    { agentName: { contains: q, mode: 'insensitive' } },
                ],
            },
            orderBy: { timestamp: 'desc' },
            take: limit,
        });
        return {
            total: rows.length,
            results: rows.map(row => ({
                alertId: row.alertId,
                logId: row.id,
                timestamp: row.timestamp.toISOString(),
                agentName: row.agentName,
                location: row.location,
                fullLog: row.fullLog,
                highlight: buildHighlight(row.fullLog, q),
            })),
        };
    }
};
exports.LogsService = LogsService;
exports.LogsService = LogsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_1.PrismaService])
], LogsService);
//# sourceMappingURL=logs.service.js.map
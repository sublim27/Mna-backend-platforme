import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma';
import { Prisma, Severity, AlertStatus, SourceType } from '@prisma/client';
import { AlertsQueryDto, AlertResponse, AlertsListResponse } from './dto/alerts.dto';

// ─── Mapper ──────────────────────────────────────────────────────────────────

type AlertRow = Prisma.AlertGetPayload<object>;

function toAlertResponse(row: AlertRow): AlertResponse {
  return {
    id:          row.id,
    title:       row.ruleDescription,
    description: buildDescription(row),
    severity:    row.severity as any,
    status:      row.status   as any,
    sourceType:  row.sourceType as any,
    clientId:    row.clientId,
    rule:        `[${row.ruleId}] ${row.ruleDescription}`,
    sourceIp:    row.srcIp,
    destIp:      row.dstIp,
    timestamp:   row.timestamp.toISOString(),
    assignee:    row.assignee,
    mitre:       row.mitreTechniqueId ?? null,
    riskScore:   row.ruleLevel * 6,
    geo: row.geoLat != null
      ? {
          country: row.geoCountryIsoCode!,
          city:    row.geoCityName!,
          lat:     row.geoLat,
          lon:     row.geoLon!,
        }
      : null,
    tags:        row.ruleGroups,
    firedtimes:  row.ruleFiredtimes,
    location:    row.location,
    agentName:   row.agentName,
    agentId:     row.agentId,
    decoder:     row.decoderName,
    compliance: {
      pci_dss:     row.compliancePciDss,
      gdpr:        row.complianceGdpr,
      nist_800_53: row.complianceNist80053,
      hipaa:       row.complianceHipaa,
      tsc:         row.complianceTsc,
    },
  };
}

function buildDescription(row: AlertRow): string {
  const src   = row.srcIp ? `${row.srcIp}:${row.srcPort ?? '?'}` : 'unknown source';
  const dst   = row.dstIp ? `${row.dstIp}:${row.dstPort ?? '?'}` : 'unknown dest';
  const mitre = row.mitreTechniqueId
    ? ` MITRE ${row.mitreTechniqueId} — ${row.mitreTactic}.`
    : '';
  return `${row.ruleDescription}. ${src} → ${dst}. Agent: ${row.agentName}.${mitre}`;
}

// ─── Severity → level range ───────────────────────────────────────────────────

const SEV_LEVEL_RANGES: Record<string, { gte?: number; lte?: number }> = {
  critical: { gte: 15, lte: 15 },
  high:     { gte: 10, lte: 14 },
  medium:   { gte: 7,  lte: 9  },
  low:      { gte: 4,  lte: 6  },
  info:     { gte: 0,  lte: 3  },
};

// ─── Repository ──────────────────────────────────────────────────────────────

@Injectable()
export class AlertsRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ── Helper to safely extract count from Prisma groupBy ──────────────────────
  private extractCount(count: any): number {
    return typeof count === 'number' ? count : 0;
  }

  // ── findAll ─────────────────────────────────────────────────────────────────

  async findAll(query: AlertsQueryDto): Promise<AlertsListResponse> {
    const page  = query.page  ?? 1;
    const limit = query.limit ?? 25;
    const skip  = (page - 1) * limit;

    // ── Build where clause ────────────────────────────────────────────────────
    const where: Prisma.AlertWhereInput = {};

    if (query.clientId)   where.clientId  = query.clientId;
    if (query.status)     where.status    = query.status   as AlertStatus;
    if (query.sourceType) where.sourceType = query.sourceType as SourceType;

    if (query.severity) {
      where.severity = query.severity as Severity;
    }

    if (query.q) {
      const q = query.q;
      where.OR = [
        { ruleDescription: { contains: q, mode: 'insensitive' } },
        { srcIp:           { contains: q } },
        { id:              { contains: q } },
        { fullLog:         { contains: q, mode: 'insensitive' } },
        { agentName:       { contains: q, mode: 'insensitive' } },
      ];
    }

    // ── Build orderBy ─────────────────────────────────────────────────────────
    const dir = query.order === 'asc' ? 'asc' : 'desc';
    const orderBy: Prisma.AlertOrderByWithRelationInput =
      query.sortBy === 'severity'  ? { ruleLevel: dir }   :
      query.sortBy === 'status'    ? { status:    dir }   :
      /* default timestamp */        { timestamp: dir };

    // ── Execute count + page queries in parallel ───────────────────────────────
    const [total, rows] = await this.prisma.$transaction([
      this.prisma.alert.count({ where }),
      this.prisma.alert.findMany({ where, orderBy, skip, take: limit }),
    ]);

    // ── Aggregations (run in parallel too) ────────────────────────────────────
    // In production with real OpenSearch you would use a single aggs-only query.
    // With Postgres we use groupBy — 4 cheap queries run concurrently.
    // ✅ FIXED: Added required orderBy parameter to each groupBy call
    const [bySev, byStatus, bySource, byClient] = await Promise.all([
      this.prisma.alert.groupBy({
        by: ['severity'],
        where,
        _count: true,
        orderBy: { severity: 'asc' },  // ✅ ADDED
      }),
      this.prisma.alert.groupBy({
        by: ['status'],
        where,
        _count: true,
        orderBy: { status: 'asc' },  // ✅ ADDED
      }),
      this.prisma.alert.groupBy({
        by: ['sourceType'],
        where,
        _count: true,
        orderBy: { sourceType: 'asc' },  // ✅ ADDED
      }),
      this.prisma.alert.groupBy({
        by: ['clientId'],
        where,
        _count: true,
        orderBy: { clientId: 'asc' },  // ✅ ADDED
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
        // ✅ FIXED: Use extractCount() helper to safely handle _count type union
        bySeverity:   Object.fromEntries(bySev.map(r    => [r.severity,   this.extractCount(r._count)])),
        byStatus:     Object.fromEntries(byStatus.map(r  => [r.status,     this.extractCount(r._count)])),
        bySourceType: Object.fromEntries(bySource.map(r  => [r.sourceType, this.extractCount(r._count)])),
        byClient:     Object.fromEntries(byClient.map(r  => [r.clientId,   this.extractCount(r._count)])),
      },
    };
  }

  // ── findById ─────────────────────────────────────────────────────────────────

  async findById(id: string): Promise<AlertResponse | null> {
    const row = await this.prisma.alert.findUnique({ where: { id } });
    return row ? toAlertResponse(row) : null;
  }

  // ── updateStatus ──────────────────────────────────────────────────────────────

  async updateStatus(
    id: string,
    updates: Partial<{ status: string; assignee: string; notes: string }>,
  ): Promise<AlertResponse | null> {
    try {
      const row = await this.prisma.alert.update({
        where: { id },
        data: {
          ...(updates.status   != null && { status:   updates.status   as AlertStatus }),
          ...(updates.assignee != null && { assignee: updates.assignee }),
          ...(updates.notes    != null && { notes:    updates.notes    }),
        },
      });
      return toAlertResponse(row);
    } catch (e: any) {
      // P2025 = record not found
      if (e?.code === 'P2025') return null;
      throw e;
    }
  }

  // ── getStats ─────────────────────────────────────────────────────────────────
  // Used by AlertsService.getStats() — pure aggregations, no row fetching.

  async getStats(clientId?: string): Promise<{
    total: number;
    critical: number; high: number; medium: number; low: number; info: number;
    new: number; investigating: number; resolved: number; false_positive: number;
  }> {
    const where: Prisma.AlertWhereInput = clientId ? { clientId } : {};

    const [total, bySev, byStatus] = await this.prisma.$transaction([
      this.prisma.alert.count({ where }),
      // ✅ FIXED: Added required orderBy parameter
      this.prisma.alert.groupBy({
        by: ['severity'],
        where,
        _count: true,
        orderBy: { severity: 'asc' },  // ✅ ADDED
      }),
      // ✅ FIXED: Added required orderBy parameter
      this.prisma.alert.groupBy({
        by: ['status'],
        where,
        _count: true,
        orderBy: { status: 'asc' },  // ✅ ADDED
      }),
    ]);

    const sev    = Object.fromEntries(bySev.map(r    => [r.severity, this.extractCount(r._count)]));
    const status = Object.fromEntries(byStatus.map(r  => [r.status,  this.extractCount(r._count)]));

    return {
      total,
      critical:       (sev['critical'] ?? 0) as number,
      high:           (sev['high'] ?? 0) as number,
      medium:         (sev['medium'] ?? 0) as number,
      low:            (sev['low'] ?? 0) as number,
      info:           (sev['info'] ?? 0) as number,
      new:            (status['new'] ?? 0) as number,
      investigating:  (status['investigating'] ?? 0) as number,
      resolved:       (status['resolved'] ?? 0) as number,
      false_positive: (status['false_positive'] ?? 0) as number,
    };
  }
}
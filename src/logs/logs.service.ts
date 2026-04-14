import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma';
import { Prisma } from '@prisma/client';

// ─── Response types (same shape as before — frontend stays compatible) ────────

export interface LogEntry {
  id:              string;
  timestamp:       string;
  correlationType: 'trigger' | 'context' | 'related';
  agentId:         string;
  agentName:       string;
  agentIp:         string;
  ruleId:          string;
  ruleLevel:       number;
  ruleDescription: string;
  ruleGroups:      string[];
  decoder:         string;
  location:        string;
  data:            Record<string, string>;
  fullLog:         string;
  predecoder?: {
    program_name: string;
    timestamp:    string;
    hostname:     string;
  };
}

export interface AlertLogsResponse {
  alertId:   string;
  totalLogs: number;
  summary: {
    trigger: LogEntry;
    context: LogEntry[];
    related: LogEntry[];
  };
  timeline: LogEntry[];
}

export interface LogSearchResponse {
  total:   number;
  results: Array<{
    alertId:   string;
    logId:     string;
    timestamp: string;
    agentName: string;
    location:  string;
    fullLog:   string;
    highlight: string;
  }>;
}

// ─── Mapper ──────────────────────────────────────────────────────────────────

type LogRow = Prisma.LogGetPayload<object>;

function toLogEntry(row: LogRow): LogEntry {
  return {
    id:              row.id,
    timestamp:       row.timestamp.toISOString(),
    correlationType: row.correlationType as any,
    agentId:         row.agentId,
    agentName:       row.agentName,
    agentIp:         row.agentIp,
    ruleId:          row.ruleId,
    ruleLevel:       row.ruleLevel,
    ruleDescription: row.ruleDescription,
    ruleGroups:      row.ruleGroups,
    decoder:         row.decoderName,
    location:        row.location,
    data:            row.data as Record<string, string>,
    fullLog:         row.fullLog,
    predecoder:      row.predecoderProgramName
      ? {
          program_name: row.predecoderProgramName,
          timestamp:    row.predecoderTimestamp!,
          hostname:     row.predecoderHostname!,
        }
      : undefined,
  };
}

function buildHighlight(fullLog: string, needle: string): string {
  const idx   = fullLog.toLowerCase().indexOf(needle.toLowerCase());
  const start = Math.max(0, idx - 40);
  return idx >= 0
    ? fullLog.slice(start, start + 120)
    : fullLog.slice(0, 120);
}

// ─── Service ─────────────────────────────────────────────────────────────────

@Injectable()
export class LogsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Get all correlated logs for a given alert, grouped into
   * trigger / context / related and sorted as a timeline.
   */
  async findByAlertId(alertId: string): Promise<AlertLogsResponse> {
    // Verify alert exists
    const alert = await this.prisma.alert.findUnique({
      where: { id: alertId },
      select: { id: true },
    });
    if (!alert) throw new NotFoundException(`Alert ${alertId} not found`);

    // Fetch all logs for this alert, oldest first
    const rows = await this.prisma.log.findMany({
      where:   { alertId },
      orderBy: { timestamp: 'asc' },
    });

    if (rows.length === 0) {
      throw new NotFoundException(`No logs found for alert ${alertId}`);
    }

    const entries = rows.map(toLogEntry);

    const triggerEntry = entries.find(e => e.correlationType === 'trigger');
    if (!triggerEntry) {
      throw new NotFoundException(`Trigger log missing for alert ${alertId}`);
    }

    return {
      alertId,
      totalLogs: entries.length,
      summary: {
        trigger: triggerEntry,
        context: entries.filter(e => e.correlationType === 'context'),
        related: entries.filter(e => e.correlationType === 'related'),
      },
      timeline: entries, // already sorted oldest → newest
    };
  }

  /**
   * Full-text search across raw log lines.
   *
   * Uses Postgres ILIKE for case-insensitive substring matching.
   * In production with OpenSearch you would use multi_match instead.
   */
  async search(q: string, limit = 50): Promise<LogSearchResponse> {
    if (!q.trim()) return { total: 0, results: [] };

    const rows = await this.prisma.log.findMany({
      where: {
        OR: [
          { fullLog:         { contains: q, mode: 'insensitive' } },
          { ruleDescription: { contains: q, mode: 'insensitive' } },
          { srcIp:           { contains: q } },
          { agentName:       { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });

    return {
      total: rows.length,
      results: rows.map(row => ({
        alertId:   row.alertId,
        logId:     row.id,
        timestamp: row.timestamp.toISOString(),
        agentName: row.agentName,
        location:  row.location,
        fullLog:   row.fullLog,
        highlight: buildHighlight(row.fullLog, q),
      })),
    };
  }
}
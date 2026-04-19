import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { AuthGuard } from '../common/guards/auth.guard';

/**
 * LOGS ENDPOINTS
 * ──────────────────────────────────────────────────────────────────────────────
 * GET  /api/logs/search?q=...&limit=50   full-text search across all raw logs
 * GET  /api/logs/:alertId                all correlated logs for a given alert
 *
 * The alert-scoped version is also accessible via the alerts controller:
 *   GET /api/alerts/:id/logs → delegates to LogsService.findByAlertId()
 * Both routes return the same shape.
 */
@Controller('api/logs')
@UseGuards(AuthGuard)
export class LogsController {
  constructor(private readonly logsService: LogsService) {}

  // Static route first — must be declared before :alertId
  @Get('search')
  search(
    @Query('q')     q:      string,
    @Query('limit') limit?: string,
  ) {
    return this.logsService.search(q ?? '', limit ? parseInt(limit, 10) : 50);
  }

  @Get(':alertId')
  findByAlertId(@Param('alertId') alertId: string) {
    return this.logsService.findByAlertId(alertId);
  }
}

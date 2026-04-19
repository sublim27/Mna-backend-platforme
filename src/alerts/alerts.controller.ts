import {
  Controller, Get, Patch, Param,
  Query, Body, HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import { AlertsService }         from './alerts.service';
import { LogsService }           from '../logs/logs.service';
import { AlertsQueryDto, UpdateAlertStatusDto } from './dto/alerts.dto';
import { AuthGuard } from '../common/guards/auth.guard';

/**
 * ALERTS ENDPOINTS
 * ──────────────────────────────────────────────────────────────────────────────
 * GET    /api/alerts                  paginated list + filters + aggregations
 * GET    /api/alerts/stats            KPI counts for dashboard widgets
 * GET    /api/alerts/search/logs      full-text search across all raw logs
 * GET    /api/alerts/:id              single alert detail
 * GET    /api/alerts/:id/logs         correlated raw logs for this alert
 * PATCH  /api/alerts/:id/status       update SOC workflow status/assignee/notes
 *
 * IMPORTANT: NestJS resolves routes top-to-bottom within a controller.
 * Static path segments ('stats', 'search') MUST be declared before ':id'
 * to prevent them from being swallowed as an id value.
 */
@Controller('api/alerts')
@UseGuards(AuthGuard)
export class AlertsController {
  constructor(
    private readonly alertsService: AlertsService,
    private readonly logsService:   LogsService,
  ) {}

  // ── Collection ───────────────────────────────────────────────────────────────

  @Get()
  findAll(@Query() query: AlertsQueryDto) {
    return this.alertsService.findAll(query);
  }

  // ── Static routes — MUST come before :id ─────────────────────────────────────

  @Get('stats')
  getStats(@Query('clientId') clientId?: string) {
    return this.alertsService.getStats(clientId);
  }

  @Get('search/logs')
  searchLogs(
    @Query('q')     q:      string,
    @Query('limit') limit?: string,
  ) {
    return this.logsService.search(q ?? '', limit ? parseInt(limit, 10) : 50);
  }

  // ── Item routes — after static routes ────────────────────────────────────────

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.alertsService.findById(id);
  }

  @Get(':id/logs')
  getAlertLogs(@Param('id') id: string) {
    return this.logsService.findByAlertId(id);
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.OK)
  updateStatus(
    @Param('id') id:  string,
    @Body()      dto: UpdateAlertStatusDto,
  ) {
    return this.alertsService.updateStatus(id, dto);
  }
}

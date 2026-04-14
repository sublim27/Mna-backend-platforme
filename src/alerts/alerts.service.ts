import { Injectable, NotFoundException } from '@nestjs/common';
import { AlertsRepository } from './alerts.repository';
import {
  AlertsQueryDto, AlertsListResponse,
  AlertResponse, UpdateAlertStatusDto,
} from './dto/alerts.dto';
@Injectable()
export class AlertsService {
  constructor(private readonly repo: AlertsRepository) {}

  async findAll(query: AlertsQueryDto): Promise<AlertsListResponse> {
    return this.repo.findAll(query);
  }

  async findById(id: string): Promise<AlertResponse> {
    const alert = await this.repo.findById(id);
    if (!alert) throw new NotFoundException(`Alert ${id} not found`);
    return alert;
  }

  async updateStatus(id: string, dto: UpdateAlertStatusDto): Promise<AlertResponse> {
    const updated = await this.repo.updateStatus(id, dto);
    if (!updated) throw new NotFoundException(`Alert ${id} not found`);
    return updated;
  }

  /**
   * Stats for dashboard KPI cards.
   * Uses pure GROUP BY aggregations — no row fetching.
   */
  async getStats(clientId?: string) {
    return this.repo.getStats(clientId);
  }
}
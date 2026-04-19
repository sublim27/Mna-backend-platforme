import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';
import { IncidentsService } from './incidents.service';

@Controller('api/incidents')
@UseGuards(AuthGuard)
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Post()
  create(
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('severity') severity: string,
    @Body('assignedTo') assignedTo?: string,
  ) {
    return this.incidentsService.create({
      title,
      description,
      severity,
      assignedTo,
    });
  }

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('severity') severity?: string,
  ) {
    return this.incidentsService.findAll({ status, severity });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.incidentsService.findById(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.incidentsService.updateStatus(id, status);
  }
}

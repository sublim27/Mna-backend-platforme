import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, HttpCode, HttpStatus, Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ClientsService }    from './client.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { UpdateManifestFieldsDto, UpdateRawManifestDto } from './dto/manifest.dto';
import { AuthGuard }         from '../common/guards/auth.guard';
import { AdminGuard }        from '../common/guards/admin.guard';

/**
 * CLIENTS ENDPOINTS  (all admin-only)
 * ──────────────────────────────────────────────────────────────────────────────
 * POST   /api/clients                              create client
 * GET    /api/clients                              list all clients with stats
 * GET    /api/clients/:slug                        single client detail
 * PATCH  /api/clients/:slug                        update client info
 * DELETE /api/clients/:slug                        soft-delete
 * GET    /api/clients/:slug/stats                  alert KPIs
 *
 * ── Manifest endpoints ────────────────────────────────────────────────────────
 * GET    /api/clients/:slug/manifests              get all 5 manifests (raw wins over generated)
 * PATCH  /api/clients/:slug/manifests/fields       edit specific fields → regenerates YAML
 * PATCH  /api/clients/:slug/manifests/raw          save raw YAML overrides
 * DELETE /api/clients/:slug/manifests/raw          reset raw overrides → back to generated
 * GET    /api/clients/:slug/manifests/bundle       download full YAML bundle
 *
 * ── Deploy endpoints ──────────────────────────────────────────────────────────
 * POST   /api/clients/:slug/deploy                 kubectl apply (mocked)
 * DELETE /api/clients/:slug/deploy                 kubectl delete namespace (mocked)
 * POST   /api/clients/:slug/deploy/restart         kubectl rollout restart (mocked)
 * GET    /api/clients/:slug/deploy/status          pod/daemonset status (mocked)
 */
@UseGuards(AuthGuard, AdminGuard)
@Controller('api/clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  // ── Collection ─────────────────────────────────────────────────────────────

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateClientDto) {
    return this.clientsService.create(dto);
  }

  @Get()
  findAll() {
    return this.clientsService.findAll();
  }

  // ── Static routes — MUST come before :slug ─────────────────────────────────

  // ── Item routes ────────────────────────────────────────────────────────────

  @Get(':slug/stats')
  getStats(@Param('slug') slug: string) {
    return this.clientsService.getStats(slug);
  }

  // ── Manifest routes ────────────────────────────────────────────────────────

  @Get(':slug/manifests/bundle')
  async downloadBundle(@Param('slug') slug: string, @Res() res: Response) {
    const yaml = await this.clientsService.getManifestBundle(slug);
    res.setHeader('Content-Type',        'application/x-yaml');
    res.setHeader('Content-Disposition', `attachment; filename="${slug}-manifests.yaml"`);
    res.send(yaml);
  }

  @Get(':slug/manifests')
  getManifests(@Param('slug') slug: string) {
    return this.clientsService.getManifests(slug);
  }

  @Patch(':slug/manifests/fields')
  updateManifestFields(
    @Param('slug') slug: string,
    @Body()        dto:  UpdateManifestFieldsDto,
  ) {
    return this.clientsService.updateManifestFields(slug, dto);
  }

  @Patch(':slug/manifests/raw')
  updateRawManifests(
    @Param('slug') slug: string,
    @Body()        dto:  UpdateRawManifestDto,
  ) {
    return this.clientsService.updateRawManifests(slug, dto);
  }

  @Delete(':slug/manifests/raw')
  @HttpCode(HttpStatus.OK)
  resetRawManifests(@Param('slug') slug: string) {
    return this.clientsService.resetRawManifests(slug);
  }

  // ── Deploy routes ──────────────────────────────────────────────────────────

  @Get(':slug/deploy/status')
  getDeployStatus(@Param('slug') slug: string) {
    return this.clientsService.getDeployStatus(slug);
  }

  @Post(':slug/deploy')
  @HttpCode(HttpStatus.OK)
  deploy(@Param('slug') slug: string) {
    return this.clientsService.deploy(slug);
  }

  @Delete(':slug/deploy')
  @HttpCode(HttpStatus.OK)
  undeploy(@Param('slug') slug: string) {
    return this.clientsService.undeploy(slug);
  }

  @Post(':slug/deploy/restart')
  @HttpCode(HttpStatus.OK)
  restartDeployment(@Param('slug') slug: string) {
    return this.clientsService.restartDeployment(slug);
  }

  // ── Item routes ────────────────────────────────────────────────────────────

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.clientsService.findBySlug(slug);
  }

  @Patch(':slug')
  update(
    @Param('slug') slug: string,
    @Body()        dto:  UpdateClientDto,
  ) {
    return this.clientsService.update(slug, dto);
  }

  @Delete(':slug')
  @HttpCode(HttpStatus.OK)
  remove(@Param('slug') slug: string) {
    return this.clientsService.remove(slug);
  }
}
import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService }   from '../prisma';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';

@Injectable()
export class ClientsRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildPipelineConfig(slug: string, vpnCidr: string) {
    const kafkaTopic      = `wazuh-alerts-${slug}`;
    const opensearchIndex = `wazuh-alerts-${slug}-*`;
    const fluentbitConfig = {
      input:   { name: 'tail', path: '/var/log/wazuh/alerts/alerts.json', tag: `wazuh.${slug}`, mem_buf_limit: '50MB', refresh_interval: 5 },
      filters: [
        { name: 'record_modifier', record: { clientId: slug } },
        { name: 'grep',            regex:  { clientId: slug } },
      ],
      output: { name: 'kafka', brokers: '${KAFKA_BOOTSTRAP}', topics: kafkaTopic },
    };
    return { kafkaTopic, opensearchIndex, fluentbitConfig };
  }

  private slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  validateSlug(slug: string) {
    if (!this.slugRegex.test(slug))
      throw new ConflictException(`Slug "${slug}" is invalid. Use lowercase letters, numbers, and hyphens only.`);
  }

  // ── CRUD ───────────────────────────────────────────────────────────────────

  async create(dto: CreateClientDto) {
    this.validateSlug(dto.slug);
    const existing = await this.prisma.client.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException(`Client with slug "${dto.slug}" already exists.`);

    const { kafkaTopic, opensearchIndex, fluentbitConfig } = this.buildPipelineConfig(dto.slug, dto.vpnCidr);

    return this.prisma.client.create({
      data: {
        slug:            dto.slug,
        name:            dto.name,
        shortName:       dto.shortName,
        industry:        dto.industry,
        siemTechnology:  dto.siemTechnology ?? 'Wazuh',
        color:           dto.color ?? '#1AABBA',
        contactName:     dto.contactName,
        contactEmail:    dto.contactEmail,
        contactPhone:    dto.contactPhone,
        contractStatus:  dto.contractStatus as any,
        contractStart:   new Date(dto.contractStart),
        contractEnd:     dto.contractEnd ? new Date(dto.contractEnd) : null,
        vpnCidr:         dto.vpnCidr,
        kafkaTopic,
        opensearchIndex,
        fluentbitConfig,
        deployStatus:    'not_deployed',
      },
    });
  }

  async findAll() {
    const clients = await this.prisma.client.findMany({
      where:   { isActive: true },
      orderBy: { createdAt: 'desc' },
    });

    const stats = await this.prisma.alert.groupBy({
      by:     ['clientId', 'severity', 'status'],
      _count: { _all: true },
    });

    return clients.map(c => {
      const clientStats = stats.filter(s => s.clientId === c.slug);
      return {
        ...c,
        stats: {
          total:    clientStats.reduce((acc, s) => acc + s._count._all, 0),
          critical: clientStats.filter(s => s.severity === 'critical').reduce((acc, s) => acc + s._count._all, 0),
          high:     clientStats.filter(s => s.severity === 'high').reduce((acc, s) => acc + s._count._all, 0),
          open:     clientStats.filter(s => s.status === 'new' || s.status === 'investigating').reduce((acc, s) => acc + s._count._all, 0),
        },
      };
    });
  }

  async findBySlug(slug: string) {
    return this.prisma.client.findUnique({ where: { slug } });
  }

  async update(slug: string, dto: UpdateClientDto) {
    return this.prisma.client.update({
      where: { slug },
      data:  {
        ...dto,
        contractStatus: dto.contractStatus as any,
        contractEnd:    dto.contractEnd ? new Date(dto.contractEnd) : undefined,
      },
    });
  }

  async softDelete(slug: string) {
    return this.prisma.client.update({
      where: { slug },
      data:  { isActive: false, contractStatus: 'churned' as any },
    });
  }

  async getStats(slug: string) {
    const [bySeverity, byStatus] = await Promise.all([
      this.prisma.alert.groupBy({ by: ['severity'], where: { clientId: slug }, _count: { _all: true } }),
      this.prisma.alert.groupBy({ by: ['status'],   where: { clientId: slug }, _count: { _all: true } }),
    ]);
    return {
      bySeverity: Object.fromEntries(bySeverity.map(r => [r.severity, r._count._all])),
      byStatus:   Object.fromEntries(byStatus.map(r =>   [r.status,   r._count._all])),
      total:      bySeverity.reduce((acc, r) => acc + r._count._all, 0),
    };
  }

  // ── Manifest methods ───────────────────────────────────────────────────────

  async updateManifestFields(slug: string, fields: Record<string, any>) {
    return this.prisma.client.update({
      where: { slug },
      data:  { manifestFields: fields },
    });
  }

  async updateRawManifests(slug: string, raw: Record<string, string> | null) {
    return this.prisma.client.update({
      where: { slug },
      data:  { rawManifests: raw ?? undefined },
    });
  }

  // ── Deploy methods ─────────────────────────────────────────────────────────

  async updateDeployStatus(slug: string, status: string) {
    return this.prisma.client.update({
      where: { slug },
      data:  {
        deployStatus: status,
        deployedAt:   status === 'deployed' ? new Date() : undefined,
      },
    });
  }
}

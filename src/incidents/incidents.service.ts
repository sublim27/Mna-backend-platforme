import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { prisma } from '../prisma';
import { sendIncidentCreatedEmail } from '../common/notifications/email-notifier';

type CreateIncidentInput = {
  title: string;
  description: string;
  severity: string;
  assignedTo?: string;
};

@Injectable()
export class IncidentsService {
  private readonly logger = new Logger(IncidentsService.name);

  async create(input: CreateIncidentInput) {
    const title = input.title?.trim() || 'Untitled incident';
    const description = input.description?.trim() || 'No description provided';
    const severity = input.severity?.trim().toLowerCase() || 'medium';
    const assignedTo = input.assignedTo?.trim() || null;

    const incident = await prisma.incident.create({
      data: {
        title,
        description,
        severity,
        assignedTo,
      },
    });

    await this.createPersistentNotifications(incident);
    void this.notifyUsersByEmail(incident);
    return incident;
  }

  async findAll(filters?: { status?: string; severity?: string }) {
    return prisma.incident.findMany({
      where: {
        ...(filters?.status ? { status: filters.status } : {}),
        ...(filters?.severity ? { severity: filters.severity } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const incident = await prisma.incident.findUnique({ where: { id } });
    if (!incident) {
      throw new NotFoundException(`Incident "${id}" not found`);
    }
    return incident;
  }

  async updateStatus(id: string, status: string) {
    await this.findById(id);
    return prisma.incident.update({
      where: { id },
      data: { status },
    });
  }

  private async notifyUsersByEmail(incident: {
    id: string;
    title: string;
    description: string;
    severity: string;
    status: string;
  }) {
    try {
      const users = await prisma.user.findMany({
        where: { banned: false },
        select: { email: true },
      });

      const recipients = users.map((user) => user.email);
      const result = await sendIncidentCreatedEmail({
        incidentId: incident.id,
        title: incident.title,
        description: incident.description,
        severity: incident.severity,
        status: incident.status,
        recipients,
      });

      if (result.sent) {
        this.logger.log(`Incident ${incident.id}: email notification sent to ${result.count} users`);
      } else {
        this.logger.warn(`Incident ${incident.id}: email notification skipped/failed - ${result.reason}`);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown notification error';
      this.logger.error(`Incident ${incident.id}: email notification error - ${message}`);
    }
  }

  private async createPersistentNotifications(incident: {
    id: string;
    title: string;
    severity: string;
  }) {
    const users = await prisma.user.findMany({
      where: { banned: false },
      select: { id: true, name: true },
    });

    if (users.length === 0) return;

    const title = `New ${incident.severity.toUpperCase()} incident`;
    const message = `${incident.title} was created and requires review.`;

    await prisma.notification.createMany({
      data: users.map((user) => ({
        userId: user.id,
        title,
        message,
        type: 'incident_created',
        link: `/incidents?incident=${incident.id}`,
        metadata: {
          incidentId: incident.id,
          severity: incident.severity,
          userName: user.name,
        },
      })),
    });
  }
}

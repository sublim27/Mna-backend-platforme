"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var IncidentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
const email_notifier_1 = require("../common/notifications/email-notifier");
let IncidentsService = IncidentsService_1 = class IncidentsService {
    logger = new common_1.Logger(IncidentsService_1.name);
    async create(input) {
        const title = input.title?.trim() || 'Untitled incident';
        const description = input.description?.trim() || 'No description provided';
        const severity = input.severity?.trim().toLowerCase() || 'medium';
        const assignedTo = input.assignedTo?.trim() || null;
        const incident = await prisma_1.prisma.incident.create({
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
    async findAll(filters) {
        return prisma_1.prisma.incident.findMany({
            where: {
                ...(filters?.status ? { status: filters.status } : {}),
                ...(filters?.severity ? { severity: filters.severity } : {}),
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findById(id) {
        const incident = await prisma_1.prisma.incident.findUnique({ where: { id } });
        if (!incident) {
            throw new common_1.NotFoundException(`Incident "${id}" not found`);
        }
        return incident;
    }
    async updateStatus(id, status) {
        await this.findById(id);
        return prisma_1.prisma.incident.update({
            where: { id },
            data: { status },
        });
    }
    async notifyUsersByEmail(incident) {
        try {
            const users = await prisma_1.prisma.user.findMany({
                where: { banned: false },
                select: { email: true },
            });
            const recipients = users.map((user) => user.email);
            const result = await (0, email_notifier_1.sendIncidentCreatedEmail)({
                incidentId: incident.id,
                title: incident.title,
                description: incident.description,
                severity: incident.severity,
                status: incident.status,
                recipients,
            });
            if (result.sent) {
                this.logger.log(`Incident ${incident.id}: email notification sent to ${result.count} users`);
            }
            else {
                this.logger.warn(`Incident ${incident.id}: email notification skipped/failed - ${result.reason}`);
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown notification error';
            this.logger.error(`Incident ${incident.id}: email notification error - ${message}`);
        }
    }
    async createPersistentNotifications(incident) {
        const users = await prisma_1.prisma.user.findMany({
            where: { banned: false },
            select: { id: true, name: true },
        });
        if (users.length === 0)
            return;
        const title = `New ${incident.severity.toUpperCase()} incident`;
        const message = `${incident.title} was created and requires review.`;
        await prisma_1.prisma.notification.createMany({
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
};
exports.IncidentsService = IncidentsService;
exports.IncidentsService = IncidentsService = IncidentsService_1 = __decorate([
    (0, common_1.Injectable)()
], IncidentsService);
//# sourceMappingURL=incidents.service.js.map
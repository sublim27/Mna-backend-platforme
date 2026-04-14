"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientsController = void 0;
const common_1 = require("@nestjs/common");
const client_service_1 = require("./client.service");
const client_dto_1 = require("./dto/client.dto");
const manifest_dto_1 = require("./dto/manifest.dto");
const auth_guard_1 = require("../common/guards/auth.guard");
const admin_guard_1 = require("../common/guards/admin.guard");
let ClientsController = class ClientsController {
    clientsService;
    constructor(clientsService) {
        this.clientsService = clientsService;
    }
    create(dto) {
        return this.clientsService.create(dto);
    }
    findAll() {
        return this.clientsService.findAll();
    }
    getStats(slug) {
        return this.clientsService.getStats(slug);
    }
    async downloadBundle(slug, res) {
        const yaml = await this.clientsService.getManifestBundle(slug);
        res.setHeader('Content-Type', 'application/x-yaml');
        res.setHeader('Content-Disposition', `attachment; filename="${slug}-manifests.yaml"`);
        res.send(yaml);
    }
    getManifests(slug) {
        return this.clientsService.getManifests(slug);
    }
    updateManifestFields(slug, dto) {
        return this.clientsService.updateManifestFields(slug, dto);
    }
    updateRawManifests(slug, dto) {
        return this.clientsService.updateRawManifests(slug, dto);
    }
    resetRawManifests(slug) {
        return this.clientsService.resetRawManifests(slug);
    }
    getDeployStatus(slug) {
        return this.clientsService.getDeployStatus(slug);
    }
    deploy(slug) {
        return this.clientsService.deploy(slug);
    }
    undeploy(slug) {
        return this.clientsService.undeploy(slug);
    }
    restartDeployment(slug) {
        return this.clientsService.restartDeployment(slug);
    }
    findOne(slug) {
        return this.clientsService.findBySlug(slug);
    }
    update(slug, dto) {
        return this.clientsService.update(slug, dto);
    }
    remove(slug) {
        return this.clientsService.remove(slug);
    }
};
exports.ClientsController = ClientsController;
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [client_dto_1.CreateClientDto]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':slug/stats'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)(':slug/manifests/bundle'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "downloadBundle", null);
__decorate([
    (0, common_1.Get)(':slug/manifests'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "getManifests", null);
__decorate([
    (0, common_1.Patch)(':slug/manifests/fields'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, manifest_dto_1.UpdateManifestFieldsDto]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "updateManifestFields", null);
__decorate([
    (0, common_1.Patch)(':slug/manifests/raw'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, manifest_dto_1.UpdateRawManifestDto]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "updateRawManifests", null);
__decorate([
    (0, common_1.Delete)(':slug/manifests/raw'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "resetRawManifests", null);
__decorate([
    (0, common_1.Get)(':slug/deploy/status'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "getDeployStatus", null);
__decorate([
    (0, common_1.Post)(':slug/deploy'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "deploy", null);
__decorate([
    (0, common_1.Delete)(':slug/deploy'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "undeploy", null);
__decorate([
    (0, common_1.Post)(':slug/deploy/restart'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "restartDeployment", null);
__decorate([
    (0, common_1.Get)(':slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':slug'),
    __param(0, (0, common_1.Param)('slug')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, client_dto_1.UpdateClientDto]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':slug'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ClientsController.prototype, "remove", null);
exports.ClientsController = ClientsController = __decorate([
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard, admin_guard_1.AdminGuard),
    (0, common_1.Controller)('api/clients'),
    __metadata("design:paramtypes", [client_service_1.ClientsService])
], ClientsController);
//# sourceMappingURL=client.controller.js.map
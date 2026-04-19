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
exports.AlertsController = void 0;
const common_1 = require("@nestjs/common");
const alerts_service_1 = require("./alerts.service");
const logs_service_1 = require("../logs/logs.service");
const alerts_dto_1 = require("./dto/alerts.dto");
const auth_guard_1 = require("../common/guards/auth.guard");
let AlertsController = class AlertsController {
    alertsService;
    logsService;
    constructor(alertsService, logsService) {
        this.alertsService = alertsService;
        this.logsService = logsService;
    }
    findAll(query) {
        return this.alertsService.findAll(query);
    }
    getStats(clientId) {
        return this.alertsService.getStats(clientId);
    }
    searchLogs(q, limit) {
        return this.logsService.search(q ?? '', limit ? parseInt(limit, 10) : 50);
    }
    findOne(id) {
        return this.alertsService.findById(id);
    }
    getAlertLogs(id) {
        return this.logsService.findByAlertId(id);
    }
    updateStatus(id, dto) {
        return this.alertsService.updateStatus(id, dto);
    }
};
exports.AlertsController = AlertsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [alerts_dto_1.AlertsQueryDto]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('search/logs'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "searchLogs", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/logs'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "getAlertLogs", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, alerts_dto_1.UpdateAlertStatusDto]),
    __metadata("design:returntype", void 0)
], AlertsController.prototype, "updateStatus", null);
exports.AlertsController = AlertsController = __decorate([
    (0, common_1.Controller)('api/alerts'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [alerts_service_1.AlertsService,
        logs_service_1.LogsService])
], AlertsController);
//# sourceMappingURL=alerts.controller.js.map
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertsService = void 0;
const common_1 = require("@nestjs/common");
const alerts_repository_1 = require("./alerts.repository");
let AlertsService = class AlertsService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async findAll(query) {
        return this.repo.findAll(query);
    }
    async findById(id) {
        const alert = await this.repo.findById(id);
        if (!alert)
            throw new common_1.NotFoundException(`Alert ${id} not found`);
        return alert;
    }
    async updateStatus(id, dto) {
        const updated = await this.repo.updateStatus(id, dto);
        if (!updated)
            throw new common_1.NotFoundException(`Alert ${id} not found`);
        return updated;
    }
    async getStats(clientId) {
        return this.repo.getStats(clientId);
    }
};
exports.AlertsService = AlertsService;
exports.AlertsService = AlertsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [alerts_repository_1.AlertsRepository])
], AlertsService);
//# sourceMappingURL=alerts.service.js.map
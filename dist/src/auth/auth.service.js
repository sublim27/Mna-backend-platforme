"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_1 = require("../prisma");
let AuthService = class AuthService {
    async getSession(req) {
        const cookieHeader = req.headers.cookie || '';
        const rawCookieValue = cookieHeader
            .split(';')
            .map(c => c.trim())
            .find(c => c.startsWith('better-auth.session_token='))
            ?.substring('better-auth.session_token='.length);
        if (!rawCookieValue)
            return null;
        const decodedCookie = decodeURIComponent(rawCookieValue);
        const dbToken = decodedCookie.split('.')[0];
        const session = await prisma_1.prisma.session.findUnique({
            where: { token: dbToken },
            include: { user: true },
        });
        if (!session || session.expiresAt < new Date())
            return null;
        return {
            user: session.user,
            session: session,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)()
], AuthService);
//# sourceMappingURL=auth.service.js.map
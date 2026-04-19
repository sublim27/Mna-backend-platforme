"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const csrf_1 = require("./common/security/csrf");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const configuredOrigins = process.env.FRONTEND_URL?.split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    app.enableCors({
        origin: configuredOrigins && configuredOrigins.length > 0 ? configuredOrigins : true,
        credentials: true,
        allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
        methods: ['GET', 'HEAD', 'OPTIONS', 'POST', 'PUT', 'PATCH', 'DELETE'],
    });
    app.use((req, res, next) => {
        const csrfToken = (0, csrf_1.getOrCreateCsrfToken)(req, res);
        req.csrfToken = csrfToken;
        if (!(0, csrf_1.requiresCsrfValidation)(req)) {
            next();
            return;
        }
        const headerToken = String(req.headers['x-csrf-token'] ?? '');
        if (!headerToken || headerToken !== csrfToken) {
            res.status(403).json({
                message: `Invalid CSRF token. Provide ${csrf_1.CSRF_COOKIE_NAME} via X-CSRF-Token header.`,
            });
            return;
        }
        next();
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
    }));
    await app.listen(process.env.PORT ?? 3000);
    console.log(`Server running on http://localhost:${process.env.PORT ?? 3000}`);
}
bootstrap();
//# sourceMappingURL=main.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = void 0;
require("dotenv/config");
const better_auth_1 = require("better-auth");
const prisma_adapter_1 = require("@better-auth/prisma-adapter");
const plugins_1 = require("better-auth/plugins");
const prisma_1 = require("../prisma");
const isProduction = process.env.NODE_ENV === 'production';
exports.auth = (0, better_auth_1.betterAuth)({
    database: (0, prisma_adapter_1.prismaAdapter)(prisma_1.prisma, {
        provider: 'postgresql',
    }),
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
    },
    trustedOrigins: [process.env.FRONTEND_URL].filter((origin) => Boolean(origin)),
    plugins: [(0, plugins_1.admin)()],
    advanced: {
        crossSubDomainCookies: {
            enabled: false,
        },
        defaultCookieAttributes: {
            sameSite: isProduction ? 'none' : 'lax',
            secure: isProduction,
            httpOnly: true,
        },
    },
});
//# sourceMappingURL=auth.config.js.map
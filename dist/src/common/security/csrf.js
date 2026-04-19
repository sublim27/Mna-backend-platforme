"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CSRF_COOKIE_NAME = void 0;
exports.parseCookies = parseCookies;
exports.issueCsrfCookie = issueCsrfCookie;
exports.getOrCreateCsrfToken = getOrCreateCsrfToken;
exports.requiresCsrfValidation = requiresCsrfValidation;
const crypto_1 = require("crypto");
exports.CSRF_COOKIE_NAME = 'XSRF-TOKEN';
const CSRF_TTL_SECONDS = 60 * 60 * 24;
const UNSAFE_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);
function appendSetCookie(res, cookie) {
    const previous = res.getHeader('Set-Cookie');
    if (!previous) {
        res.setHeader('Set-Cookie', [cookie]);
        return;
    }
    if (Array.isArray(previous)) {
        res.setHeader('Set-Cookie', [...previous, cookie]);
        return;
    }
    res.setHeader('Set-Cookie', [String(previous), cookie]);
}
function parseCookies(cookieHeader) {
    if (!cookieHeader)
        return {};
    return cookieHeader
        .split(';')
        .map((part) => part.trim())
        .filter(Boolean)
        .reduce((acc, pair) => {
        const index = pair.indexOf('=');
        if (index <= 0)
            return acc;
        const key = pair.slice(0, index).trim();
        const value = decodeURIComponent(pair.slice(index + 1).trim());
        if (key)
            acc[key] = value;
        return acc;
    }, {});
}
function issueCsrfCookie(res, token) {
    const isProduction = process.env.NODE_ENV === 'production';
    const parts = [
        `${exports.CSRF_COOKIE_NAME}=${encodeURIComponent(token)}`,
        'Path=/',
        `Max-Age=${CSRF_TTL_SECONDS}`,
        `SameSite=${isProduction ? 'None' : 'Lax'}`,
    ];
    if (isProduction) {
        parts.push('Secure');
    }
    appendSetCookie(res, parts.join('; '));
}
function getOrCreateCsrfToken(req, res) {
    const cookies = parseCookies(req.headers.cookie);
    const existing = cookies[exports.CSRF_COOKIE_NAME];
    if (existing)
        return existing;
    const generated = (0, crypto_1.randomBytes)(24).toString('hex');
    issueCsrfCookie(res, generated);
    return generated;
}
function requiresCsrfValidation(req) {
    if (!req.path.startsWith('/api'))
        return false;
    if (req.path.startsWith('/api/auth'))
        return false;
    return UNSAFE_METHODS.has(req.method.toUpperCase());
}
//# sourceMappingURL=csrf.js.map
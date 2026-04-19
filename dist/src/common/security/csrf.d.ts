import type { Request, Response } from 'express';
export declare const CSRF_COOKIE_NAME = "XSRF-TOKEN";
type CookieMap = Record<string, string>;
export declare function parseCookies(cookieHeader?: string): CookieMap;
export declare function issueCsrfCookie(res: Response, token: string): void;
export declare function getOrCreateCsrfToken(req: Request, res: Response): string;
export declare function requiresCsrfValidation(req: Request): boolean;
export {};

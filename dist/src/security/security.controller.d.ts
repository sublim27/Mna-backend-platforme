import type { Request } from 'express';
export declare class SecurityController {
    getCsrfToken(req: Request): {
        csrfToken: any;
    };
}

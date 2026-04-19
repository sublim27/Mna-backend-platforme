import { Controller, Get, Req } from '@nestjs/common';
import type { Request } from 'express';

@Controller('api')
export class SecurityController {
  @Get('csrf-token')
  getCsrfToken(@Req() req: Request) {
    return {
      csrfToken: (req as any).csrfToken ?? null,
    };
  }
}


import { Injectable } from '@nestjs/common';
import { prisma } from '../prisma';
import type { Request } from 'express';

@Injectable()
export class AuthService {
  async getSession(req: Request) {
    const cookieHeader = req.headers.cookie || '';
    
    // 1. Get the raw string after "better-auth.session_token="
    const rawCookieValue = cookieHeader
      .split(';')
      .map(c => c.trim())
      .find(c => c.startsWith('better-auth.session_token='))
      ?.substring('better-auth.session_token='.length); // Safer than split('=')

    if (!rawCookieValue) return null;

    // 2. Decode it (converts %3D back to = etc)
    const decodedCookie = decodeURIComponent(rawCookieValue);

    // 3. THE FIX: Split by the dot and ONLY take the first part (the real token)
    const dbToken = decodedCookie.split('.')[0];

    // 4. Search Prisma using just the real token
    const session = await prisma.session.findUnique({
      where: { token: dbToken },
      include: { user: true },
    });

    if (!session || session.expiresAt < new Date()) return null;

    return {
      user: session.user,
      session: session,
    };
  }
}
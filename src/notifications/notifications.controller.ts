import { Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthGuard } from '../common/guards/auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('api/notifications')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  list(
    @Req() req: Request,
    @Query('limit') limit?: string,
    @Query('unreadOnly') unreadOnly?: string,
  ) {
    const user = (req as any).user;
    const parsedLimit = limit ? Number.parseInt(limit, 10) : 20;
    return this.notificationsService.listForUser(user.id, parsedLimit, unreadOnly === 'true');
  }

  @Get('unread-count')
  unreadCount(@Req() req: Request) {
    const user = (req as any).user;
    return this.notificationsService.getUnreadCount(user.id);
  }

  @Patch(':id/read')
  markRead(@Req() req: Request, @Param('id') id: string) {
    const user = (req as any).user;
    return this.notificationsService.markRead(user.id, id);
  }

  @Patch('read-all')
  markAllRead(@Req() req: Request) {
    const user = (req as any).user;
    return this.notificationsService.markAllRead(user.id);
  }
}


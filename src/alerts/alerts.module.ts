import { Module } from '@nestjs/common';
import { AlertsController } from './alerts.controller';
import { AlertsService }    from './alerts.service';
import { AlertsRepository } from './alerts.repository';
import { LogsModule }       from '../logs/logs.module';
import { AuthModule }       from '../auth/auth.module';

@Module({
  imports:     [LogsModule, AuthModule],
  controllers: [AlertsController],
  providers:   [AlertsService, AlertsRepository],
  exports:     [AlertsRepository],
})
export class AlertsModule {}

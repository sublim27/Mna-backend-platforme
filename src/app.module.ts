import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule }   from './auth/auth.module';
import { UsersModule }  from './users/users.module';
import { AlertsModule } from './alerts/alerts.module';  
import { LogsModule }   from './logs/logs.module';      
import { PrismaModule } from './prisma.module';
import { ClientsModule } from './client/client.module';
import { IncidentsModule } from './incidents/incidents.module';
import { NotificationsModule } from './notifications/notifications.module';
import { SecurityModule } from './security/security.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    AlertsModule,  
    LogsModule,   
    ClientsModule,
    IncidentsModule,
    NotificationsModule,
    SecurityModule,
  ],
})
export class AppModule {}

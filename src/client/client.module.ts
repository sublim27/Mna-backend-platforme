import { Module }            from '@nestjs/common';
import { ClientsController } from './client.controller';
import { ClientsService }    from './client.service';
import { ClientsRepository } from './client.repository';
import { AuthModule }        from '../auth/auth.module';

@Module({
  imports:     [AuthModule],
  controllers: [ClientsController],
  providers:   [ClientsService, ClientsRepository],
  exports:     [ClientsService, ClientsRepository],
})
export class ClientsModule {}
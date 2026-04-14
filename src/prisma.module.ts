import { Global, Module }  from '@nestjs/common';
import { PrismaService }   from './prisma';

@Global()   // ← makes PrismaService available everywhere automatically
@Module({
  providers: [PrismaService],
  exports:   [PrismaService],
})
export class PrismaModule {}
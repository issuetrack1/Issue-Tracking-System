import { Module } from '@nestjs/common';
import { ImplementationsController } from './implementations.controller';
import { ImplementationsService } from './implementations.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [ImplementationsController],
  providers: [ImplementationsService],
  exports: [ImplementationsService],
})
export class ImplementationsModule {}

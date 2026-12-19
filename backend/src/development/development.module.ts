import { Module } from '@nestjs/common';
import { DevelopmentService } from './development.service';
import { DevelopmentController } from './development.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [PrismaModule, NotificationsModule, AuditModule],
  providers: [DevelopmentService],
  controllers: [DevelopmentController],
  exports: [DevelopmentService],
})
export class DevelopmentModule {}

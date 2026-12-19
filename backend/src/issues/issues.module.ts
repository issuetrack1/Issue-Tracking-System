import { Module } from '@nestjs/common';
import { IssuesService } from './issues.service';
import { IssuesController } from './issues.controller';
import { AttachmentsController } from './attachments.controller';
import { CommentsController } from './comments.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [PrismaModule, NotificationsModule, AuditModule],
  providers: [IssuesService],
  controllers: [IssuesController, AttachmentsController, CommentsController],
  exports: [IssuesService],
})
export class IssuesModule {}

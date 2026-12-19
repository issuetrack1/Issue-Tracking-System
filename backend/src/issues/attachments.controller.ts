import { Controller, Post, Get, Delete, Param, UseGuards, Request, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

@ApiTags('Issue Attachments')
@ApiBearerAuth()
@Controller('issues/:issueId/attachments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttachmentsController {
  constructor(private prisma: PrismaService) {}

  @Post()
  @Roles('ICSMIS_USER', 'CUSTOMER_TEAM')
  @ApiOperation({ summary: 'Upload attachment' })
  @ApiResponse({ status: 201, description: 'Attachment uploaded successfully' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB
      },
    }),
  )
  async uploadAttachment(
    @Param('issueId') issueId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req,
  ) {
    const attachment = await this.prisma.issueAttachment.create({
      data: {
        issueId,
        fileName: file.originalname,
        filePath: file.path,
        fileSize: file.size,
        mimeType: file.mimetype,
        uploadedById: req.user.id,
      },
    });

    return attachment;
  }

  @Get()
  @ApiOperation({ summary: 'Get issue attachments' })
  @ApiResponse({ status: 200, description: 'Attachments retrieved' })
  async getAttachments(@Param('issueId') issueId: string) {
    return this.prisma.issueAttachment.findMany({
      where: { issueId },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Delete(':attachmentId')
  @Roles('ICSMIS_USER', 'CUSTOMER_TEAM', 'SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Delete attachment' })
  @ApiResponse({ status: 200, description: 'Attachment deleted' })
  async deleteAttachment(
    @Param('issueId') issueId: string,
    @Param('attachmentId') attachmentId: string,
  ) {
    return this.prisma.issueAttachment.delete({
      where: { id: attachmentId },
    });
  }
}

import { Controller, Post, Get, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { IsString, IsBoolean, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

class CreateCommentDto {
  @ApiProperty()
  @IsString()
  content: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isInternal?: boolean;
}

@ApiTags('Issue Comments')
@ApiBearerAuth()
@Controller('issues/:issueId/comments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CommentsController {
  constructor(private prisma: PrismaService) {}

  @Post()
  @ApiOperation({ summary: 'Add comment to issue' })
  @ApiResponse({ status: 201, description: 'Comment added successfully' })
  async addComment(
    @Param('issueId') issueId: string,
    @Body() dto: CreateCommentDto,
    @Request() req,
  ) {
    const comment = await this.prisma.issueComment.create({
      data: {
        issueId,
        userId: req.user.id,
        content: dto.content,
        isInternal: dto.isInternal || false,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    return comment;
  }

  @Get()
  @ApiOperation({ summary: 'Get issue comments' })
  @ApiResponse({ status: 200, description: 'Comments retrieved' })
  async getComments(@Param('issueId') issueId: string, @Request() req) {
    const where: any = { issueId };

    if (req.user.role === 'ICSMIS_USER') {
      where.isInternal = false;
    }

    return this.prisma.issueComment.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

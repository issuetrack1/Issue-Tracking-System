import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InstitutionsService } from './institutions.service';
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { UpdateInstitutionDto } from './dto/update-institution.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Institutions')
@ApiBearerAuth()
@Controller('institutions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InstitutionsController {
  constructor(private readonly institutionsService: InstitutionsService) {}

  @Post()
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Create a new institution' })
  @ApiResponse({ status: 201, description: 'Institution created successfully' })
  create(@Body() createInstitutionDto: CreateInstitutionDto) {
    return this.institutionsService.create(createInstitutionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all institutions' })
  @ApiResponse({ status: 200, description: 'Institutions retrieved successfully' })
  findAll() {
    return this.institutionsService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active institutions' })
  @ApiResponse({ status: 200, description: 'Active institutions retrieved' })
  findActive() {
    return this.institutionsService.findActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get institution by ID' })
  @ApiResponse({ status: 200, description: 'Institution retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.institutionsService.findOne(id);
  }

  @Patch(':id')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Update institution' })
  @ApiResponse({ status: 200, description: 'Institution updated successfully' })
  update(@Param('id') id: string, @Body() updateInstitutionDto: UpdateInstitutionDto) {
    return this.institutionsService.update(id, updateInstitutionDto);
  }

  @Delete(':id')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Delete institution' })
  @ApiResponse({ status: 200, description: 'Institution deleted successfully' })
  remove(@Param('id') id: string) {
    return this.institutionsService.remove(id);
  }
}

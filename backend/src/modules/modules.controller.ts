import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ModulesService } from './modules.service';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('ICSMIS Modules')
@ApiBearerAuth()
@Controller('modules')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ModulesController {
  constructor(private readonly modulesService: ModulesService) {}

  @Post()
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER')
  @ApiOperation({ summary: 'Create a new ICSMIS module' })
  @ApiResponse({ status: 201, description: 'Module created successfully' })
  create(@Body() createModuleDto: CreateModuleDto) {
    return this.modulesService.create(createModuleDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all ICSMIS modules' })
  @ApiResponse({ status: 200, description: 'Modules retrieved successfully' })
  findAll() {
    return this.modulesService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active ICSMIS modules' })
  @ApiResponse({ status: 200, description: 'Active modules retrieved' })
  findActive() {
    return this.modulesService.findActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get module by ID' })
  @ApiResponse({ status: 200, description: 'Module retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.modulesService.findOne(id);
  }

  @Patch(':id')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER')
  @ApiOperation({ summary: 'Update module' })
  @ApiResponse({ status: 200, description: 'Module updated successfully' })
  update(@Param('id') id: string, @Body() updateModuleDto: UpdateModuleDto) {
    return this.modulesService.update(id, updateModuleDto);
  }

  @Delete(':id')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Delete module' })
  @ApiResponse({ status: 200, description: 'Module deleted successfully' })
  remove(@Param('id') id: string) {
    return this.modulesService.remove(id);
  }
}

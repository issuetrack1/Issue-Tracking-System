import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Settings')
@ApiBearerAuth()
@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Get all settings' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getAllSettings(@Query('category') category?: string) {
    return this.settingsService.getAllSettings(category);
  }

  @Get(':key')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Get setting by key' })
  @ApiResponse({ status: 200, description: 'Setting retrieved successfully' })
  async getSetting(@Param('key') key: string) {
    return this.settingsService.getSetting(key);
  }

  @Get('value/:key')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Get setting value by key' })
  @ApiResponse({ status: 200, description: 'Setting value retrieved successfully' })
  async getSettingValue(@Param('key') key: string) {
    const value = await this.settingsService.getSettingValue(key);
    return { key, value };
  }

  @Post()
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Create or update a setting' })
  @ApiResponse({ status: 201, description: 'Setting created/updated successfully' })
  async setSetting(@Body() body: { key: string; value: string; description?: string; category?: string }) {
    return this.settingsService.setSetting(body.key, body.value, body.description, body.category);
  }

  @Put(':key')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Update a setting' })
  @ApiResponse({ status: 200, description: 'Setting updated successfully' })
  async updateSetting(@Param('key') key: string, @Body() body: { value: string; description?: string; category?: string }) {
    return this.settingsService.setSetting(key, body.value, body.description, body.category);
  }

  @Delete(':key')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Delete a setting' })
  @ApiResponse({ status: 200, description: 'Setting deleted successfully' })
  async deleteSetting(@Param('key') key: string) {
    return this.settingsService.deleteSetting(key);
  }

  @Get('category/:category')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Get settings by category' })
  @ApiResponse({ status: 200, description: 'Settings retrieved successfully' })
  async getSettingsByCategory(@Param('category') category: string) {
    return this.settingsService.getSettingsByCategory(category);
  }

  @Get('sla/settings')
  @Roles('SYSTEM_ADMIN', 'PROJECT_MANAGER', 'TRACKING_OFFICER')
  @ApiOperation({ summary: 'Get SLA settings' })
  @ApiResponse({ status: 200, description: 'SLA settings retrieved successfully' })
  async getSlaSettings() {
    return this.settingsService.getSlaSettings();
  }

  @Get('notifications/settings')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Get notification settings' })
  @ApiResponse({ status: 200, description: 'Notification settings retrieved successfully' })
  async getNotificationSettings() {
    return this.settingsService.getNotificationSettings();
  }

  @Get('system/settings')
  @Roles('SYSTEM_ADMIN')
  @ApiOperation({ summary: 'Get system settings' })
  @ApiResponse({ status: 200, description: 'System settings retrieved successfully' })
  async getSystemSettings() {
    return this.settingsService.getSystemSettings();
  }
}

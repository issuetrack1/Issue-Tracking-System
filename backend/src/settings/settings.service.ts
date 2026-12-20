import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getSetting(key: string) {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      throw new NotFoundException(`Setting with key ${key} not found`);
    }

    return setting;
  }

  async getSettingValue(key: string): Promise<string | null> {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key },
      select: { value: true },
    });

    return setting?.value || null;
  }

  async setSetting(key: string, value: string, description?: string, category?: string) {
    return this.prisma.systemSetting.upsert({
      where: { key },
      create: {
        key,
        value,
        description,
        category,
      },
      update: {
        value,
        description,
        category,
      },
    });
  }

  async getAllSettings(category?: string) {
    const where: any = {};
    if (category) where.category = category;

    return this.prisma.systemSetting.findMany({
      where,
      orderBy: { category: 'asc' },
    });
  }

  async getSettingsByCategory(category: string) {
    return this.prisma.systemSetting.findMany({
      where: { category },
      orderBy: { key: 'asc' },
    });
  }

  async deleteSetting(key: string) {
    return this.prisma.systemSetting.delete({
      where: { key },
    });
  }

  async getSlaSettings() {
    const settings = await this.prisma.systemSetting.findMany({
      where: { category: 'SLA' },
    });

    const slaSettings: Record<string, number> = {};
    settings.forEach((setting) => {
      slaSettings[setting.key] = parseInt(setting.value, 10);
    });

    return slaSettings;
  }

  async getNotificationSettings() {
    const settings = await this.prisma.systemSetting.findMany({
      where: { category: 'NOTIFICATIONS' },
    });

    const notificationSettings: Record<string, boolean> = {};
    settings.forEach((setting) => {
      notificationSettings[setting.key] = setting.value === 'true';
    });

    return notificationSettings;
  }

  async getSystemSettings() {
    const settings = await this.prisma.systemSetting.findMany({
      where: { category: 'SYSTEM' },
    });

    const systemSettings: Record<string, string> = {};
    settings.forEach((setting) => {
      systemSettings[setting.key] = setting.value;
    });

    return systemSettings;
  }
}

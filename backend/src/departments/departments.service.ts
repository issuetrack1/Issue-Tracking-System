import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async create(createDepartmentDto: CreateDepartmentDto) {
    const existing = await this.prisma.department.findUnique({
      where: {
        institutionId_code: {
          institutionId: createDepartmentDto.institutionId,
          code: createDepartmentDto.code,
        },
      },
    });

    if (existing) {
      throw new ConflictException('Department with this code already exists in this institution');
    }

    return this.prisma.department.create({
      data: createDepartmentDto,
      include: {
        institution: true,
        _count: { select: { users: true, issues: true } },
      },
    });
  }

  async findAll(institutionId?: string) {
    const where: any = {};
    if (institutionId) where.institutionId = institutionId;

    return this.prisma.department.findMany({
      where,
      include: {
        institution: true,
        _count: { select: { users: true, issues: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id },
      include: {
        institution: true,
        users: {
          include: { role: true },
        },
        _count: { select: { issues: true } },
      },
    });

    if (!department) {
      throw new NotFoundException(`Department with ID ${id} not found`);
    }

    return department;
  }

  async update(id: string, updateDepartmentDto: UpdateDepartmentDto) {
    await this.findOne(id);
    return this.prisma.department.update({
      where: { id },
      data: updateDepartmentDto,
      include: {
        institution: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.department.delete({ where: { id } });
  }

  async findByInstitution(institutionId: string) {
    return this.prisma.department.findMany({
      where: { institutionId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}

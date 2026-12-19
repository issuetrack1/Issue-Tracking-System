import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateDepartmentDto {
  @ApiProperty({ example: 'Human Resources' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'HR' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'uuid' })
  @IsUUID()
  institutionId: string;
}

import { IsString, IsOptional, IsArray, ValidateNested, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

class PrescriptionItemDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  dosage?: string;
}

export class CreatePrescriptionDto {
  @IsString() // O @IsUUID() si tu base de datos usa UUID estricto
  patientId: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrescriptionItemDto)
  items: PrescriptionItemDto[];
}
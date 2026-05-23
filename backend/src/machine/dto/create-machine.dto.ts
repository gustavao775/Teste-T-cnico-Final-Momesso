import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateMachineDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  serialNumber: string;

  @IsUUID()
  companyId: string;
}

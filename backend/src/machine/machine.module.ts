import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { RlsService } from '../database/rls.service';
import { Machine } from './entities/machine.entity';
import { MachineService } from './machine.service';
import { MachineController } from './machine.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Machine]), AuthModule],
  controllers: [MachineController],
  providers: [MachineService, RlsService],
})
export class MachineModule {}

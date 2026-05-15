import { Module } from '@nestjs/common';
import { PrescriptionsService } from './prescriptions.service';
import { PrescriptionsController } from './prescriptions.controller';
import { AuthModule } from '../auth/auth.module'; // <-- Importa el módulo de Auth

@Module({
  imports: [AuthModule], 
  providers: [PrescriptionsService],
  controllers: [PrescriptionsController],
})
export class PrescriptionsModule {}
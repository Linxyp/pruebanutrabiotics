import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PrescriptionsModule } from './prescriptions/prescriptions.module';
// No necesitas AppController si no lo usas, pero déjalo si está ahí

@Module({
  imports: [
    PrismaModule, 
    UsersModule, 
    AuthModule, PrescriptionsModule
  ],
})
export class AppModule {}
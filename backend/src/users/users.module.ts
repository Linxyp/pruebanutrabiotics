import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module'; // Agregamos esta línea

@Module({
  imports: [PrismaModule], // Agregamos PrismaModule aquí
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
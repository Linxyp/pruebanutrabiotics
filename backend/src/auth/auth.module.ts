import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy'; // <-- Importa la estrategia aquí

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }), // <-- Define JWT por defecto
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'SuperSecretoNutrabiotics2026',
      signOptions: { expiresIn: '12h' },
    }),
  ],
  providers: [AuthService, JwtStrategy], // <-- DEBE estar en providers
  controllers: [AuthController],
  exports: [AuthService, PassportModule], // <-- Exportamos PassportModule para otros módulos
})
export class AuthModule {}
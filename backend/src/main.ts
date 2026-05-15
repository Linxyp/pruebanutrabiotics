import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Habilitar CORS: La llave para que el Frontend y Backend se hablen
  app.enableCors({
    origin: 'http://localhost:3001', // Tu puerto de Next.js
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // 2. Pipes Globales: Para que las validaciones de tus DTOs (como el LoginDto) funcionen
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // 3. Puerto de escucha
  await app.listen(3000);
  
  console.log(`🚀 Backend de Nutrabiotics corriendo en: http://localhost:3000`);
}
bootstrap();
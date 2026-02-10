import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';


async function bootstrap() {
  const app = await NestFactory.create(AppModule);
 

  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription(
      'Api para la plataforma de solicitud de créditos para PyMEs',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config, {
  // Agregar el prefijo a todas las rutas
    extraModels: [],
    deepScanRoutes: true,
  });

  SwaggerModule.setup(`${globalPrefix}/docs`, app, document);

  // Prefijo global
  app.setGlobalPrefix('api');

  // CORS + Cookies
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  // Cookie parser
  app.use(cookieParser());

  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 Swagger disponible en http://localhost:3000/api/docs`);
}

bootstrap();

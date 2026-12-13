import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Shared between main.ts and the e2e tests so both run with the same pipes. */
export function setupApp(app: INestApplication, withDocs = false): void {
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  if (withDocs) {
    const config = new DocumentBuilder()
      .setTitle('Tech Job Radar API')
      .setDescription('Analyse which technologies the job market asks for')
      .setVersion('1.0')
      .build();
    SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));
  }
}

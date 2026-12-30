import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import hbs from 'hbs';
import { AppModule } from './app.module';
import session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.setBaseViewsDir(join(process.cwd(), 'views'));
  app.setViewEngine('hbs');

  hbs.registerPartials(join(process.cwd(), 'views/partials'));

  app.useStaticAssets(join(process.cwd(), 'public'));

  //sesion express
  app.use(
    session({
      secret: 'ciclohub-secreto-desarrollo', //cambiar por variable de entorno en producción
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24,
        sameSite: 'lax',
        secure: false,
      },
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();

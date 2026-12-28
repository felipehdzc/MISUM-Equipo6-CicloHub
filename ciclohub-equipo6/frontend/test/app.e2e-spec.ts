import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { join } from 'path';
import hbs from 'hbs';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();

    app.setBaseViewsDir(join(process.cwd(), 'views'));
    app.setViewEngine('hbs');

    hbs.registerPartials(join(process.cwd(), 'views/partials'));

    app.useStaticAssets(join(process.cwd(), 'public'));

    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200);
  });

  afterEach(async () => {
    await app.close();
  });
});

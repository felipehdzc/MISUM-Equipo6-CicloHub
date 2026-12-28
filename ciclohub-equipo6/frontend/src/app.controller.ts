
import { Controller, Get, Render } from '@nestjs/common';

@Controller()
export class AppController {

  @Get()
  @Render('home')
  getHome() {
    return {
      title: 'CicloHub',
      message: 'Bienvenido a CicloHub',
    };
  }

}

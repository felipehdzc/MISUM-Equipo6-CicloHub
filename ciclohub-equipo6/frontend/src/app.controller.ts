import { Controller, Get, Render, Req } from '@nestjs/common';
import type { Request } from 'express';
@Controller()
export class AppController {
  @Get()
  @Render('home')
  getHome(@Req() req: Request) {
    return {
      title: 'CicloHub',
      message: 'Bienvenido a CicloHub',
    };
  }
}

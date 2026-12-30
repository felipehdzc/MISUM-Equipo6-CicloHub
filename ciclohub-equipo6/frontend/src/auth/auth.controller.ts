import { Controller, Get, Post, Body, Render, Res, Query, Req } from '@nestjs/common';

import type { Request, Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  // Mostrar formulario de login
  @Get('login')
  @Render('auth/login')
  getLogin(@Query('registered') registered?: string) {
    return {
      registered: registered === 'true',
    };
  }
  // Mostrar formulario de registro
  @Get('register')
  @Render('auth/register')
  getRegister() {
    return {};
  }

  // Procesar registro
  @Post('register')
  async register(
    @Body()
    body: {
      fullName: string;
      email: string;
      password: string;
      confirmPassword: string;
    },
    @Res() res: Response,
  ) {
    try {
      // Comprobar que las contraseñas coinciden
      if (body.password !== body.confirmPassword) {
        return res.status(400).render('auth/register', {
          error: 'Las contraseñas no coinciden.',
        });
      }

      // Llamar al servicio para registrar al transportista
      await this.authService.register(body.fullName, body.email, body.password);

      // Registro correcto: ir al login
      return res.redirect('/auth/login?registered=true');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'No se ha podido completar el registro.';

      return res.status(400).render('auth/register', {
        error: message,
      });
    }
  }

  // Procesar inicio de sesión
  @Post('login')
  async login(
    @Body() body: { email: string; password: string },
    @Req() req: Request,
    @Res() res: Response,
  ) {
    try {
      const transportista = await this.authService.login(
        body.email,
        body.password,
      );

      req.session.transportistaId = transportista.id;

      return res.redirect('/');
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se ha podido iniciar sesión.';

      return res.status(401).render('auth/login', {
        error: message,
      });
    }
  }


  @Post('logout')
  logout(
    @Req() req: Request,
    @Res() res: Response,
  ) {
    req.session.destroy((error) => {
      if (error) {
        return res.status(500).send('No se ha podido cerrar la sesión.');
      }

      res.clearCookie('connect.sid');
      return res.redirect('/auth/login');
    });
  }
}

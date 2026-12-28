import { Controller, Get, Render } from '@nestjs/common';

@Controller('auth')
export class AuthController {

    @Get('login')
    @Render('auth/login')
    getLogin() {
        return {};
    }

    @Get('register')
    @Render('auth/register')
    getRegister() {
        return {};
    }

}
import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class SessionMiddleware implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction) {
        const locals = res.locals;

        locals.loggedIn = !!req.session?.transportistaId;

        next();
    }
}

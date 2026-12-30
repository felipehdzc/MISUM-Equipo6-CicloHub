import 'express-session';

//añadimos a sesion data el campo transportistaId para poder guardar el id del transportista en la sesión
declare module 'express-session' {
    interface SessionData {
        transportistaId?: string;
    }
}
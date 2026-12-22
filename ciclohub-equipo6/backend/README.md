# CicloHub · Backend

Monorepo de NestJS con un microservicio por carpeta en `apps/`.

| Aplicación  | Qué hace                                                       | Puerto |
| ----------- | -------------------------------------------------------------- | ------ |
| `pasarela`  | Única entrada a la API. Comprueba el JWT y reparte peticiones  | 3000   |
| `usuarios`  | Gestores, usuarios, operarios, credenciales y login            | 3002   |
| `prestamos` | Estaciones, bicicletas, reservas y alquileres                  | 3003   |

El 3001 queda libre para el frontend. Los puertos se cambian con la variable `PORT`.

## Estructura de cada microservicio

```
apps/<servicio>/
├── src/
│   ├── core/
│   │   ├── domain/          Entidades, objetos valor, agregados y eventos. Sin NestJS ni MongoDB
│   │   ├── application/     Casos de uso
│   │   └── ports/           Interfaces que necesita el núcleo (repositorios, bus de eventos)
│   ├── infrastructure/
│   │   ├── controllers/     Entrada: HTTP y consumidores de Kafka
│   │   ├── repositories/    Implementación de los repositorios con MongoDB
│   │   ├── services/        Implementación de los demás puertos (Kafka, Redis, JWT)
│   │   └── shared/          Configuración, filtros e interceptores
│   ├── app.module.ts        Une cada puerto con su implementación
│   └── main.ts
└── test/                    Pruebas e2e
```

`infrastructure` depende de `core`, nunca al revés. Un servicio no importa código de otro ni accede a su base de datos.

La pasarela no tiene `core` ni `repositories` porque no contiene reglas de negocio ni base de datos.

## Uso

```bash
npm ci
npm run start:dev:pasarela      # cada uno en su terminal
npm run start:dev:usuarios
npm run start:dev:prestamos

npm run build                   # compila los tres
npm run lint
npm test
npm run test:e2e
```

# CicloHub

Plataforma SaaS de gestión de préstamos de bicicletas para ayuntamientos, entidades urbanísticas y otros organismos que promueven la movilidad sostenible.

Una misma instancia da servicio a varios gestores. Cada uno administra sus usuarios, estaciones, bicicletas, alquileres e incidencias sin acceder a los datos de los demás.

Proyecto común del Máster Universitario en Ingeniería del Software (MISum), Universidad de Murcia, curso 2026/2027.

> **Estado:** en desarrollo. Este documento describe el alcance completo del proyecto, no solo lo ya implementado.

## Contenidos

- [Funcionalidad](#funcionalidad)
- [Reglas de negocio](#reglas-de-negocio)
- [Planes de suscripción](#planes-de-suscripción)
- [Requisitos no funcionales](#requisitos-no-funcionales)
- [Arquitectura y tecnologías](#arquitectura-y-tecnologías)
- [Puesta en marcha](#puesta-en-marcha)
- [Calidad y pruebas](#calidad-y-pruebas)
- [Commits](#commits)
- [Documentación y entregables](#documentación-y-entregables)
- [Equipo](#equipo)

## Funcionalidad

**Usuario**

- Completa su alta con el código de activación que le facilita el gestor.
- Consulta las bicicletas cercanas a su ubicación.
- Reserva, alquila y devuelve bicicletas, también en una estación distinta a la de origen.
- Notifica que una estación está llena al intentar devolver la bicicleta.
- Registra incidencias sobre bicicletas y puntos de anclaje.
- Consulta su historial, sus estadísticas de uso, sus incidencias y su situación en el servicio.
- Solicita la reactivación de su cuenta si está bloqueada.

**Gestor**

- Consulta y da de baja a los usuarios, y reactiva cuentas bloqueadas.
- Da de alta estaciones, las cierra temporalmente y las da de baja.
- Da de alta y de baja bicicletas y operarios.
- Establece los límites de uso diario y semanal y la duración máxima de las reservas.
- Revisa las incidencias, las asigna a operarios y hace efectiva la baja de las bicicletas irreparables.

**Operario**

- Registra incidencias y se las asigna.
- Resuelve incidencias o propone la baja de la bicicleta, justificando el motivo.
- Traslada bicicletas entre estaciones.
- Actualiza el número de anclajes disponibles de una estación.

La ocupación media de las estaciones por franjas horarias también estará disponible.

## Reglas de negocio

**Alquileres**

- Un usuario solo puede tener un alquiler activo.
- Si la estación de devolución está llena y el usuario lo notifica, recibe dos horas extra.
- Cuando una estación está llena, se notifica una incidencia al gestor.
- Se conserva el histórico de estaciones por las que pasa cada bicicleta.

**Reservas**

- Un usuario solo puede tener una reserva activa.
- La bicicleta queda apartada hasta que se inicia el alquiler, se cancela la reserva o vence el plazo.
- Una reserva cancelada no cuenta como caducada.

**Bloqueos**

- Un usuario se bloquea al acumular tres reservas caducadas o al superar los límites de uso.
- Un usuario bloqueado no puede reservar ni alquilar.
- Siempre se registra el motivo del bloqueo.

**Estaciones e incidencias**

- Una estación solo puede cerrarse o darse de baja si está vacía.
- Una bicicleta con un desperfecto notificado pasa a no estar disponible.

Ciclo de vida de una incidencia de bicicleta:

```mermaid
stateDiagram-v2
    state "Pendiente" as P
    state "Resuelta" as R
    state "Pendiente de baja" as B
    state "Cerrada" as C
    [*] --> P: se registra
    P --> R: el operario repara la bicicleta
    P --> B: el operario la considera irreparable
    B --> C: el gestor da de baja la bicicleta
    R --> [*]
    C --> [*]
```

## Planes de suscripción

| Plan    | Estaciones                          | Bicicletas          |
| ------- | ----------------------------------- | ------------------- |
| Básico  | Máximo 10, con 10 anclajes cada una | Máximo 100 en total |
| Premium | Sin límite                          | Sin límite          |

## Requisitos no funcionales

- **Aislamiento:** ningún gestor accede a los datos de otro.
- **Disponibilidad:** servicio 24 x 7.
- **Accesibilidad:** nivel AA de las WCAG 2.2.
- **Idiomas:** español e inglés desde la primera versión.
- **Seguridad:** mitigación de las vulnerabilidades del OWASP Top 10 más reciente.
- **Protección de datos:** mecanismos que faciliten al gestor cumplir el RGPD y la normativa española (LOPD).
- **Privacidad:** en la segunda versión, solo se podrá ver la ubicación de las bicicletas no devueltas en plazo.

## Arquitectura y tecnologías

La aplicación parte de una estructura MVC en el primer cuatrimestre y evoluciona hacia un backend de microservicios con un frontend independiente.

| Área                   | Tecnología o enfoque                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| Backend                | Node.js y NestJS                                                                                         |
| Diseño                 | Arquitectura limpia y hexagonal, Domain-Driven Design                                                    |
| Microservicios         | Comunicación por eventos; CQRS y Event Sourcing en algunos servicios                                     |
| API                    | Pasarela descrita con OpenAPI y un módulo GraphQL                                                        |
| Web                    | MVC adaptable al inicio; después React, con algunos módulos PWA (Next.js en estudio)                     |
| Móvil                  | React Native para iOS y Android                                                                          |
| Autenticación y acceso | OAuth2 y JWT                                                                                             |
| Datos                  | Al menos dos tipos de base de datos, por ejemplo relacional y NoSQL. **PENDIENTE:** indicar las elegidas |


## Puesta en marcha

### Requisitos previos

- Git.
- Node.js 24.24.0.
- npm.
- [NVM](https://github.com/nvm-sh/nvm) (recomendado).

### Clonar el repositorio

```bash
git clone https://github.com/felipehdzc/MISUM-Equipo6-CicloHub.git
cd MISUM-Equipo6-CicloHub
```

### Configurar la versión de Node.js

Si se dispone de NVM, ejecutar desde la raíz del repositorio:

```bash
nvm install
nvm use
```

La versión de Node.js se encuentra definida en el archivo `.nvmrc`.

### Backend

Desde la raíz del repositorio:

```bash
cd ciclohub-equipo6/backend
npm ci
npm run start:dev
```

Disponible en http://localhost:3000.

### Frontend

Desde otra terminal situada en la raíz del repositorio:

```bash
cd ciclohub-equipo6/frontend
npm ci
PORT=3001 npm run start:dev
```

Disponible en http://localhost:3001.

Los comandos anteriores están orientados a Linux y WSL.

Para consultar las normas de colaboración y el flujo de
desarrollo, véase [CONTRIBUTING.md](CONTRIBUTING.md).


## Calidad y pruebas

```bash
npm run lint       # estilo de código
npm run test       # pruebas unitarias
npm run test:cov   # cobertura
npm run test:e2e   # pruebas de endpoints
```

| Tipo                | Herramienta                                          |
| ------------------- | ---------------------------------------------------- |
| Estilo de código    | ESLint con la guía de Airbnb                         |
| Calidad y cobertura | SonarQube                                            |
| Unitarias           | Jest                                                 |
| Mutación            | Stryker                                              |
| Frontend            | jest-dom                                             |
| Endpoints           | supertest y ficheros `.rest` en la carpeta `request` |
| Extremo a extremo   | Cypress                                              |
| Rendimiento         | JMeter                                               |

El plan incluye además pruebas metamórficas y de regresión. Las pruebas usan una base de datos propia, configurada con variables de entorno, y nunca la de producción.

## Commits

El proyecto sigue [Conventional Commits](https://www.conventionalcommits.org/es/v1.0.0/):

```text
feat(reservas): cancelar una reserva activa
fix(alquileres): corregir el cálculo del límite semanal
docs: actualizar el README
```

## Equipo

| Nombre                      | GitHub |
|-----------------------------|--------|
| Sergio Antón López          | [@SergioAntonLopezumu](https://github.com/SergioAntonLopezumu) |
| Javier García Cutillas      | [@jgarciacutillas](https://github.com/jgarciacutillas) |
| Javier Verdú Valera         | [@javierverduvalera](https://github.com/javierverduvalera) |
| Felipe Hernández Cánovas    | [@felipehdzc](https://github.com/felipehdzc) |
| Blanca María Lorca Córcoles | [@Shiroless](https://github.com/Shiroless) |

- **Tutor o tutora:** Francisco Javier Bermúdez Ruiz
- [**Tablero de Jira**](https://gapjgarciacutillas.atlassian.net/jira/software/projects/E6/boards/35/backlog)

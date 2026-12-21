# Guía de contribución a CicloHub

Este documento establece las normas de colaboración del equipo
de desarrollo de CicloHub, así como el procedimiento para
incorporar cambios al repositorio.

## 1. Requisitos previos

- Git.
- Node.js 24.24.0.
- npm.
- NVM (recomendado).

## 2. Configuración del entorno

Clonar el repositorio y acceder al directorio del proyecto.

```bash
git clone https://github.com/felipehdzc/MISUM-Equipo6-CicloHub.git
cd MISUM-Equipo6-CicloHub
```

Instalar y seleccionar la versión de Node.js definida en `.nvmrc`.

```bash
nvm install
nvm use
```

### Backend

Desde la raíz del repositorio:

```bash
cd ciclohub-equipo6/backend
npm ci
npm run start:dev
```

### Frontend

Desde otra terminal situada en la raíz del repositorio:

```bash
cd ciclohub-equipo6/frontend
npm ci
PORT=3001 npm run start:dev
```

Los comandos anteriores están orientados a Linux y WSL.

## 3. Gestión de tareas

El equipo utiliza Jira para gestionar los requisitos, historias
de usuario, tareas y planificación del proyecto.

Las Issues de GitHub se utilizarán para comunicar errores
técnicos y propuestas de mejora.

Cuando corresponda, las ramas y Pull Requests incluirán el
identificador de la tarea de Jira asociada.

## 4. Estrategia de ramas

El proyecto sigue GitHub Flow.

- La rama `main` debe mantenerse estable y desplegable.
- Cada tarea se desarrollará en una rama independiente.
- Los cambios se integrarán mediante Pull Requests.
- Se evitarán las modificaciones directas sobre `main`.
- Las ramas se eliminarán una vez integradas.

### Nomenclatura de ramas

| Prefijo   | Finalidad                         |
| --------- | --------------------------------- |
| feat/     | Nueva funcionalidad               |
| fix/      | Corrección de errores             |
| chore/    | Configuración y mantenimiento     |
| refactor/ | Refactorización                   |
| docs/     | Documentación                     |
| test/     | Pruebas                           |
| ci/       | Integración y despliegue continuo |

Ejemplos:

- `feat/E6-1-registro-usuario`
- `fix/validacion-reserva`
- `chore/project-setup`
- `ci/github-actions`

## 5. Convención de commits

Se utilizará Conventional Commits.

Formato:

```text
tipo(ambito): descripción
```

El ámbito es opcional.

Ejemplos:

```text
feat(usuarios): implementar registro de usuarios
fix(reservas): corregir validación de caducidad
test(alquileres): añadir pruebas unitarias
docs: actualizar instrucciones de instalación
ci: configurar integración continua
```

Los commits deberán ser pequeños, coherentes y estar
identificados con la autoría de quien realiza los cambios.

## 6. Procedimiento de contribución

### 6.1. Actualizar la rama principal

```bash
git switch main
git pull --ff-only origin main
```

### 6.2. Crear una rama de trabajo

```bash
git switch -c feat/E6-1-registro-usuario
```

### 6.3. Implementar y comprobar los cambios

Ejecutar las siguientes comprobaciones desde el directorio de
cada aplicación modificada:

```bash
npm run lint
npm run format:check
npm run build
npm run test:cov
npm run test:e2e
```

Para corregir automáticamente los problemas de formato y las
infracciones de ESLint que admitan corrección automática:

```bash
npm run lint:fix
npm run format
```

Se recomienda revisar los cambios realizados por estas herramientas
antes de registrarlos en Git.

#### Análisis local con SonarQube

Los desarrolladores que dispongan del entorno local de SonarQube
pueden ejecutar:

```bash
npm run sonar
```

Este comando ejecuta las pruebas unitarias, genera el informe
de cobertura y realiza el análisis estático de la aplicación.

Consultar la [guía de configuración de SonarQube](infra/sonarqube/README.md).

El análisis local de SonarQube es actualmente una comprobación
recomendada durante el desarrollo.

### 6.4. Registrar los cambios

```bash
git status
git add <archivos>
git diff --staged
git commit -m "feat(usuarios): implementar registro de usuarios"
```

### 6.5. Publicar la rama

```bash
git push -u origin feat/E6-1-registro-usuario
```

### 6.6. Crear una Pull Request

- Seleccionar `main` como rama de destino.
- Utilizar un título conforme a Conventional Commits.
- Completar la plantilla de Pull Request.
- Referenciar la tarea de Jira cuando corresponda.
- Solicitar la revisión de otro integrante del equipo.
- Resolver las observaciones recibidas.

## 7. Política de revisión y fusión

Las Pull Requests deberán cumplir los siguientes criterios:

- Contar con al menos una aprobación de otro integrante.
- Obtener la aprobación de un propietario del código.
- Resolver las conversaciones pendientes.
- Superar las comprobaciones de calidad aplicables.
- Estar actualizadas respecto a la rama principal.

Los propietarios del código se definen en `.github/CODEOWNERS`.

Se utilizará exclusivamente Squash and Merge para integrar
los cambios en `main`, utilizando el título de la Pull Request
como mensaje del commit resultante.

### 7.1. Comprobaciones automáticas

Las Pull Requests dirigidas a `main` ejecutan automáticamente
el workflow de integración continua.

Para poder integrar los cambios deben superarse las siguientes
comprobaciones obligatorias:

- Quality (backend).
- Quality (frontend).

Si alguna comprobación falla, el autor deberá consultar los
registros de GitHub Actions, corregir el problema y publicar
los cambios en la misma rama.

La actualización de la Pull Request iniciará una nueva ejecución
del workflow.

Los criterios adicionales de cobertura y calidad se incorporarán
una vez acordados por el equipo.

## 8. Seguridad y gestión de configuración

- No incluir contraseñas, tokens ni credenciales en el código.
- Utilizar variables de entorno para la configuración sensible.
- Mantener actualizados los archivos `.env.example`.
- No versionar dependencias ni archivos compilados.
- Versionar los archivos `package-lock.json`.
- Utilizar datos y entornos independientes para las pruebas.

## 9. Uso de herramientas de inteligencia artificial

Se permite utilizar herramientas de inteligencia artificial
como apoyo al desarrollo.

Cada integrante será responsable de revisar, comprender,
validar y documentar las contribuciones generadas con ayuda
de estas herramientas conforme a los requisitos académicos.

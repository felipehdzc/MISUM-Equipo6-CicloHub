# SonarQube local — CicloHub

Este directorio contiene la configuración necesaria para desplegar
una instancia local de SonarQube Community Build mediante Docker
Compose y realizar análisis estáticos del backend y del frontend
de CicloHub.

El objetivo es facilitar la detección temprana de problemas de
calidad, seguridad, fiabilidad y mantenibilidad durante el desarrollo.

## 1. Arquitectura

El entorno está formado por dos servicios:

| Servicio  | Tecnología                | Finalidad                              |
| --------- | ------------------------- | -------------------------------------- |
| sonarqube | SonarQube Community Build | Análisis de calidad del código         |
| sonar-db  | PostgreSQL 17             | Persistencia de los datos de SonarQube |

Ambos servicios se comunican mediante una red Docker propia.

PostgreSQL se utiliza exclusivamente para la infraestructura de
SonarQube y permanece independiente de las bases de datos de
CicloHub.

La interfaz web está disponible por defecto en:

http://localhost:9000

## 2. Requisitos previos

- Docker Engine o Docker Desktop.
- Docker Compose.
- Node.js en la versión especificada en `.nvmrc`.
- npm.
- Dependencias instaladas en la aplicación que se desea analizar.

SonarQube utiliza Elasticsearch internamente y requiere los
siguientes límites mínimos del sistema:

| Parámetro        | Valor mínimo |
| ---------------- | -----------: |
| vm.max_map_count |       524288 |
| fs.file-max      |       131072 |
| nofile           |       131072 |
| nproc            |         8192 |

Los límites `nofile` y `nproc` están definidos en `compose.yml`.

### 2.1. Comprobación de los parámetros

Ejecutar:

```bash
docker run --rm alpine sysctl vm.max_map_count
docker run --rm alpine sysctl fs.file-max
```

Si los valores cumplen los mínimos establecidos, continuar con
la configuración del entorno.

### 2.2. Linux

Si el valor de `vm.max_map_count` es insuficiente, puede modificarse
temporalmente mediante:

```bash
sudo sysctl -w vm.max_map_count=524288
```

Para establecerlo de forma persistente, configurar el parámetro
en un archivo de `/etc/sysctl.d/`.

### 2.3. Windows con WSL2 y Docker Desktop

Desde PowerShell, comprobar el valor efectivo:

```powershell
wsl -d docker-desktop -u root -- sysctl vm.max_map_count
```

Si es insuficiente, puede modificarse temporalmente mediante:

```powershell
wsl -d docker-desktop -u root -- sysctl -w vm.max_map_count=524288
```

Para configurar el parámetro de arranque de WSL2, editar el archivo
`%USERPROFILE%\.wslconfig`, conservando las opciones existentes.

```ini
[wsl2]
kernelCommandLine = "sysctl.vm.max_map_count=524288"
```

Si ya existe una definición de `kernelCommandLine`, incorporar
el parámetro a la configuración existente.

Cerrar Docker Desktop, guardar el trabajo pendiente y ejecutar:

```powershell
wsl --shutdown
```

Volver a iniciar Docker Desktop y comprobar nuevamente el valor
efectivo desde un contenedor.

## 3. Configuración de las variables de entorno

Desde la raíz del repositorio:

```bash
cd infra/sonarqube
cp .env.example .env
```

En PowerShell puede utilizarse:

```powershell
Copy-Item .env.example .env
```

Completar las variables del archivo `.env`.

| Variable             | Descripción                    |
| -------------------- | ------------------------------ |
| SONAR_DB_NAME        | Nombre de la base de datos     |
| SONAR_DB_USER        | Usuario de PostgreSQL          |
| SONAR_DB_PASSWORD    | Contraseña local de PostgreSQL |
| SONAR_PORT           | Puerto de acceso a SonarQube   |
| SONAR_HOST_URL       | URL de la instancia local      |
| SONAR_BACKEND_TOKEN  | Token de análisis del backend  |
| SONAR_FRONTEND_TOKEN | Token de análisis del frontend |

Inicialmente, los tokens pueden permanecer vacíos hasta que se
creen los proyectos en SonarQube.

Cada desarrollador debe establecer su propia contraseña local.

Se puede generar una contraseña aleatoria mediante:

```bash
openssl rand -hex 24
```

El archivo `.env` está excluido del control de versiones.

No deben incluirse credenciales reales en `.env.example`.

Si se modifica `SONAR_PORT`, se debe actualizar también
`SONAR_HOST_URL`.

## 4. Puesta en marcha

Desde `infra/sonarqube/`, validar la configuración:

```bash
docker compose config --quiet
```

Arrancar los servicios:

```bash
docker compose up -d
```

Comprobar su estado:

```bash
docker compose ps
```

Consultar los registros:

```bash
docker compose logs -f sonarqube
```

La primera ejecución puede tardar varios minutos.

Cuando SonarQube esté operativo, acceder a:

http://localhost:9000

Las credenciales iniciales son:

- Usuario: `admin`
- Contraseña: `admin`

Cambiar la contraseña de administrador durante el primer acceso.

Esta contraseña es independiente de la utilizada por PostgreSQL.

## 5. Creación de los proyectos

Cada desarrollador debe crear dos proyectos en su instancia local
desde la opción Projects → Create Project → Local Project.

| Campo                | Backend            | Frontend            |
| -------------------- | ------------------ | ------------------- |
| Project display name | CicloHub - Backend | CicloHub - Frontend |
| Project key          | ciclohub-backend   | ciclohub-frontend   |
| Main branch          | main               | main                |

Las claves deben coincidir exactamente con las definidas en
los archivos `sonar-project.properties`.

Para la definición de código nuevo seleccionar:

- Is custom.
- Number of days.
- 60 días.

Se utiliza una ventana temporal de 60 días para facilitar el
seguimiento de los cambios realizados durante el desarrollo
del MVP.

## 6. Generación de tokens

Acceder a My Account → Security → Generate Tokens.

Crear un token de análisis para cada proyecto.

| Campo   | Backend                | Frontend                |
| ------- | ---------------------- | ----------------------- |
| Name    | ciclohub-backend-local | ciclohub-frontend-local |
| Type    | Project Analysis Token | Project Analysis Token  |
| Project | CicloHub - Backend     | CicloHub - Frontend     |

Seleccionar una fecha de expiración adecuada.

Guardar los tokens generados en las variables correspondientes
del archivo `infra/sonarqube/.env`.

```dotenv
SONAR_BACKEND_TOKEN=
SONAR_FRONTEND_TOKEN=
```

Cada token debe estar asociado exclusivamente a su proyecto.

Los tokens son personales y no deben compartirse ni incorporarse
al repositorio.

## 7. Ejecución de los análisis

El proyecto utiliza SonarScanner for NPM como dependencia de
desarrollo de cada aplicación.

La ejecución se automatiza mediante el script `scan.mjs`,
compartido por el backend y el frontend.

### 7.1. Backend

Desde la raíz del repositorio:

```bash
cd ciclohub-equipo6/backend
npm ci
npm run sonar
```

Resultados:

http://localhost:9000/dashboard?id=ciclohub-backend

### 7.2. Frontend

Desde la raíz del repositorio:

```bash
cd ciclohub-equipo6/frontend
npm ci
npm run sonar
```

Resultados:

http://localhost:9000/dashboard?id=ciclohub-frontend

### 7.3. Funcionamiento del análisis

El comando `npm run sonar` realiza las siguientes operaciones:

1. Ejecuta las pruebas unitarias mediante Jest.
2. Genera el informe de cobertura en formato LCOV.
3. Lee las variables de entorno locales.
4. Selecciona el token correspondiente a la aplicación.
5. Ejecuta SonarScanner.
6. Envía los resultados a SonarQube.
7. Espera al resultado del Quality Gate.

Si las dependencias ya están instaladas y actualizadas,
únicamente es necesario ejecutar `npm run sonar`.

## 8. Configuración del análisis

Cada aplicación dispone de su propio archivo
`sonar-project.properties`.

Estos archivos establecen:

- La identificación del proyecto.
- Los directorios de código fuente.
- Los archivos de pruebas.
- Las exclusiones del análisis.
- La configuración de TypeScript.
- La ubicación del informe de cobertura de Jest.

Los informes de cobertura se generan en:

- `ciclohub-equipo6/backend/coverage/lcov.info`
- `ciclohub-equipo6/frontend/coverage/lcov.info`

## 9. Métricas de calidad

SonarQube permite consultar, entre otras, las siguientes métricas:

| Métrica         | Finalidad                                    |
| --------------- | -------------------------------------------- |
| Security        | Identificar problemas de seguridad           |
| Reliability     | Detectar posibles defectos de funcionamiento |
| Maintainability | Evaluar la mantenibilidad del código         |
| Coverage        | Evaluar la cobertura de las pruebas          |
| Duplications    | Detectar código duplicado                    |
| Issues          | Consultar las incidencias detectadas         |

Actualmente se utiliza el Quality Gate predeterminado Sonar way.

Los criterios de calidad obligatorios del proyecto se encuentran
pendientes de validación por parte del equipo.

El análisis local es independiente de las comprobaciones
ejecutadas en GitHub Actions.

## 10. Persistencia y gestión de los servicios

Docker Compose utiliza volúmenes para conservar la información
entre reinicios.

| Volumen          | Contenido                    |
| ---------------- | ---------------------------- |
| sonar_db_data    | Base de datos PostgreSQL     |
| sonar_data       | Datos e índices de SonarQube |
| sonar_extensions | Extensiones                  |
| sonar_logs       | Registros                    |

Detener temporalmente los servicios:

```bash
docker compose stop
```

Reanudar los servicios:

```bash
docker compose start
```

Eliminar los contenedores conservando los volúmenes:

```bash
docker compose down
```

Recrear los contenedores:

```bash
docker compose up -d
```

**Advertencia:** `docker compose down -v` elimina los volúmenes
persistentes, incluyendo los proyectos, usuarios, tokens y
resultados de los análisis.

## 11. Resolución de problemas

### SonarQube no arranca

Consultar los registros de los servicios:

```bash
docker compose logs sonarqube
docker compose logs sonar-db
```

Comprobar los requisitos de Elasticsearch y la configuración
de PostgreSQL.

### Error de autenticación

Comprobar que:

- El token corresponde al proyecto analizado.
- El token no ha expirado.
- Las claves de los proyectos son correctas.
- La URL de SonarQube corresponde a la instancia local.

### El análisis no muestra cobertura

Comprobar que Jest genera el informe correctamente:

```bash
npm run test:cov
```

Verificar la existencia de `coverage/lcov.info`.

### PostgreSQL rechaza la conexión

Comprobar que las credenciales del archivo `.env` coinciden con
las utilizadas durante la inicialización de la base de datos.

Modificar la contraseña del archivo `.env` no actualiza
automáticamente una base de datos ya inicializada.

### El análisis devuelve un Quality Gate fallido

Consultar el panel del proyecto para identificar las condiciones
incumplidas.

El análisis puede haberse completado correctamente aunque el
comando devuelva un código de error por incumplir el Quality Gate.

# Análisis estático y formato en CicloHub

**CCPS · Equipo 6** · La configuración se encuentra en el archivo `eslint.config.mjs` de cada proyecto dentro de `ciclohub-equipo6/`.

## Qué comprobamos antes de integrar un cambio

Si confirmamos una reserva antes de que termine el guardado, podemos anunciar un éxito aunque falle la base de datos. ESLint puede detectar que hemos dejado una promesa sin atender. Prettier puede formatear esa misma línea. Para comprobar si una reserva ya caducada se rechaza, necesitamos ejecutar una prueba con datos y un resultado esperado.

| Herramienta | Enfoque                                                                                               | Aplicación en CicloHub                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| ESLint      | Revisa la estructura del código sin ejecutar la aplicación. En TypeScript consulta también los tipos. | Detecta errores probables, incumplimientos de la guía de estilo y dependencias prohibidas.                 |
| Prettier    | Lee el código y vuelve a escribirlo con un formato uniforme.                                          | Reduce los cambios de formato en las revisiones y evita discutir por comillas, sangrías o saltos de línea. |

En cada aplicación ejecutamos `npm run lint` y `npm run format:check`. Para corregir lo automatizable usamos `npm run lint:fix` y después `npm run format`. Revisamos el cambio con `git diff` y repetimos las comprobaciones. El CI ejecuta ambos controles por separado y `--max-warnings=0` hace que incluso un aviso impida superar el control de ESLint.

Los dos archivos `.prettierrc` fijan dos espacios, comillas simples cuando corresponda, punto y coma, comas finales, paréntesis en las flechas, espacios entre llaves y finales de línea LF. El ancho de 100 columnas orienta al formateador. `eslint-config-prettier/flat` va al final de cada configuración para desactivar reglas incompatibles. Prettier se ejecuta en su propio paso, por lo que prescindimos de `eslint-plugin-prettier`.

## Cómo adaptamos Airbnb

Partimos de las recomendaciones de `@eslint/js` y `typescript-eslint` con información de tipos. Sobre esa base elegimos **32 criterios** inspirados en Airbnb y en los riesgos de CicloHub. Algunos ya están activos en las recomendaciones. Los declaramos para dejar clara la política del equipo. No afirmamos equivalencia con todo el paquete de Airbnb, que declara compatibilidad con ESLint 7 y 8.

| Decisión y motivo                                                                                                                                             | Reglas seleccionadas                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Usar el alcance de bloque, distinguir constantes y evitar ocultar el identificador de un usuario. Se admiten declaraciones de funciones al final del archivo. | `no-var`, `prefer-const`, `no-shadow`, `no-use-before-define`                                                         |
| Evitar que una función cambie por sorpresa el objeto que recibe o encadene asignaciones.                                                                      | `no-param-reassign` con `props: true`, `no-multi-assign`                                                              |
| Comparar sin conversiones implícitas y detectar expresiones que comparan una variable consigo misma.                                                          | `eqeqeq`, `no-self-compare`                                                                                           |
| Hacer legibles las condiciones de bloqueo y evitar ocultar asignaciones en un retorno.                                                                        | `no-nested-ternary`, `no-unneeded-ternary`, `no-else-return`, `no-lonely-if`, `default-case-last`, `no-return-assign` |
| Construir objetos y mensajes de forma clara. Detectar una interpolación escrita entre comillas normales.                                                      | `object-shorthand`, `prefer-object-spread`, `prefer-template`, `no-template-curly-in-string`                          |
| Evitar que un `map` genere valores ausentes por olvidar el retorno. Facilitar la lectura de callbacks y parámetros opcionales.                                | `array-callback-return`, `prefer-arrow-callback`, `prefer-rest-params`, `prefer-spread`, `default-param-last`         |
| Evitar ejecutar texto como código, alterar prototipos nativos o confundir objetos envoltorio con valores primitivos.                                          | `no-eval`, `no-new-func`, `no-implied-eval`, `no-extend-native`, `no-new-wrappers`                                    |
| Evitar un retorno que el constructor de `Promise` descartaría.                                                                                                | `no-promise-executor-return`                                                                                          |
| Revisar trazas de depuración, agrupar importaciones y hacer explícitos los incrementos mediante `+= 1`. Se permite separar `import type`.                     | `no-console`, `no-duplicate-imports`, `no-plusplus`                                                                   |

En TypeScript sustituimos `no-shadow`, `no-use-before-define`, `default-param-last` y `no-implied-eval` por sus variantes `@typescript-eslint`. Así evitamos diagnósticos duplicados y tenemos en cuenta la sintaxis de TypeScript. Rechazamos `any` explícito y variables sin uso. Un argumento obligatorio que se ignora deliberadamente puede empezar por `_`.

## Qué añade cada plugin

| Componente                 | Dónde se aplica y por qué                                                                                                                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript-eslint`        | En los archivos TypeScript de ambos proyectos. `projectService` permite consultar el tipo de retorno y detectar promesas desatendidas con `@typescript-eslint/no-floating-promises`.                                  |
| `eslint-plugin-import-x`   | En ambos proyectos. `import-x/no-cycle` detecta ciclos entre módulos de ejecución, `import-x/no-self-import` detecta autoimportaciones y `import-x/no-unresolved` avisa de rutas que el analizador no puede resolver. |
| `eslint-plugin-boundaries` | En el backend. `boundaries/dependencies` comprueba la dirección de las dependencias y el aislamiento de cada servicio. También se revisan las importaciones de tipos entre capas.                                     |
| `eslint-plugin-cypress`    | En `cypress/`. Una espera fija como `cy.wait(5000)` hace la prueba lenta o inestable. Es preferible esperar una condición observable, como un botón habilitado.                                                       |
| `eslint-plugin-jest-dom`   | En `test/dom/`. Favorece asertos que expresan el comportamiento, como `expect(boton).toBeDisabled()` cuando se comprueba si el botón está deshabilitado.                                                              |

`eslint-import-resolver-typescript` ayuda a resolver archivos TypeScript y rutas definidas en `tsconfig.json`. Los plugins de pruebas revisan cómo están escritas. Ejecutarlas requiere configurar por separado Cypress, Jest y el entorno DOM.

**Compatibilidad.** Usamos `eslint-plugin-import-x` para mantener ESLint 10. El paquete original `eslint-plugin-import@2.32.0` declara soporte hasta ESLint 9. El derivado proporciona la regla `import-x/no-cycle`. Usamos una sola implementación.

### Ejemplo de una promesa

```ts
// El guardado queda pendiente y el llamador puede recibir una respuesta demasiado pronto.
repositorio.guardar(reserva);

// Dentro de un caso de uso asíncrono que necesita confirmar el guardado.
await repositorio.guardar(reserva);
```

Para propagar el resultado también podemos devolver la promesa al llamador. Conservamos `void bootstrap()` en el arranque de NestJS. El operador `void` deja explícito que se descarta el resultado y **no gestiona el rechazo**. En una operación crítica como guardar un préstamo, debemos esperar su finalización o devolver la promesa y decidir cómo tratar los errores.

## Qué dependencias permite el backend

En `apps/usuarios` y `apps/prestamos`, los casos de uso dependen de interfaces. Por ejemplo, `ReservarBicicleta` usa un puerto `RepositorioReservas` y un adaptador de infraestructura lo implementa para MongoDB. El módulo de NestJS conecta ambos. Así podemos probar el caso de uso con un repositorio en memoria.

| Archivo de origen                   | Destinos permitidos dentro de la misma aplicación |
| ----------------------------------- | ------------------------------------------------- |
| `src/core/domain/`                  | Dominio                                           |
| `src/core/ports/`                   | Puertos y dominio                                 |
| `src/core/application/`             | Aplicación, puertos y dominio                     |
| `src/infrastructure/`               | Infraestructura y las tres capas del núcleo       |
| `src/app.module.ts` y `src/main.ts` | Composición, infraestructura y núcleo             |
| Pruebas junto al código y `test/`   | Código y pruebas del propio servicio              |

Las importaciones entre servicios se rechazan incluso si unen dos archivos de dominio. El ciclo `A → B → A` dentro de una misma capa lo detecta `import-x/no-cycle`. Los ciclos exclusivos de tipos quedan fuera de ese control de ejecución. La comprobación de capas sigue aplicándose a los tipos.

**Alcance de la política propuesta.** El núcleo queda aislado también de paquetes externos y módulos de Node. Estos se admiten en infraestructura, composición y pruebas. Si necesitamos una librería pura en el núcleo, revisaremos el caso y autorizaremos solo la dependencia justificada. La pasarela carece de núcleo propio. Al crear una ubicación nueva, hay que clasificarla en `boundaries/files` antes de que pueda participar en las dependencias permitidas. Tratamos los dos ejemplos de Nest, `app.controller.ts` y `app.service.ts`, como infraestructura mientras permanezcan en la raíz de `src/`.

El frontend sigue su estructura MVC. Aplicamos los controles de módulos a `src/` y `test/` en TypeScript, `public/js/` en JavaScript y a los archivos JavaScript y TypeScript de `test/dom/` y `cypress/`. Las plantillas, estilos y otros formatos incluidos en los scripts de Prettier reciben control de formato.

## Qué reglas descartamos y por qué

| Regla o restricción                                  | Motivo                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `class-methods-use-this`                             | Un método de un controlador de NestJS puede exponer una ruta sin consultar estado de la instancia.                       |
| `no-await-in-loop` y prohibición general de `for…of` | Algunas operaciones deben conservar el orden. En las revisiones valoramos si son independientes y se pueden paralelizar. |
| `no-void`                                            | El arranque actual de NestJS explicita que no recoge el resultado de `bootstrap`.                                        |
| `no-underscore-dangle`                               | MongoDB utiliza `_id`. Lo mantenemos en el adaptador y lo traducimos al identificador de dominio.                        |
| `import-x/prefer-default-export`                     | Las exportaciones con nombre facilitan localizar servicios, puertos y casos de uso.                                      |
| Reglas de sangría, comillas y espaciado              | Prettier ya resuelve estas decisiones con una configuración común.                                                       |

## Evidencias para la memoria

Conviene conservar la referencia del commit, el enlace al CI y un ejemplo con la infracción, el diagnóstico y el cambio que la resuelve. Para reproducir las comprobaciones aisladas, desde la raíz y con las dependencias instaladas, se puede ejecutar `node herramientas/ccps/probar-reglas.mjs`. El programa comprueba 27 ejemplos de backend y 12 de frontend. Los errores deliberados se generan en una carpeta temporal. El resultado solo es correcto si cada archivo recibe exactamente los diagnósticos previstos.

### Resultado de referencia

En una copia aislada de la estructura de la [PR 7](https://github.com/felipehdzc/MISUM-Equipo6-CicloHub/pull/7), con Node 24.24.0, se verificaron la instalación limpia, el análisis, el formato, la compilación, cuatro pruebas unitarias y cuatro de extremo a extremo con Jest y Supertest. Coincidieron los 39 resultados previstos de la configuración, incluidos los casos válidos. En los archivos de ejemplo `apps/usuarios/src/app.service.ts` y `src/app.service.ts`, la configuración anterior activaba 103 reglas en cada uno. La configuración propuesta activa 122 y 121 respectivamente, contando reglas heredadas y avisos. El total varía por tipo de archivo y por versión.

Estos ejemplos comprueban la configuración. Las reglas de negocio, la comunicación en ejecución y los ciclos producidos exclusivamente por la inyección de dependencias de NestJS requieren otras pruebas.

## Referencias

- Universidad de Murcia, MISum, CCPS 2026/27. _Sesión 2. Análisis estático de código_, apartados 2 a 5, y _Especificación del entregable_.
- [Guía de JavaScript de Airbnb](https://github.com/airbnb/javascript) y [compatibilidad de su configuración base](https://github.com/airbnb/javascript/blob/master/packages/eslint-config-airbnb-base/package.json).
- [Reglas de ESLint](https://eslint.org/docs/latest/rules/), [integración de Prettier](https://prettier.io/docs/integrating-with-linters) y [promesas en TypeScript](https://typescript-eslint.io/rules/no-floating-promises/).
- [Políticas de dependencias](https://www.jsboundaries.dev/docs/rules/dependencies/), [análisis de importaciones](https://github.com/un-ts/eslint-plugin-import-x) y [resolución de rutas TypeScript](https://github.com/import-js/eslint-import-resolver-typescript).
- [Compatibilidad del plugin original 2.32.0](https://github.com/import-js/eslint-plugin-import/blob/v2.32.0/package.json) y [soporte de versiones de ESLint](https://eslint.org/version-support/).
- [Cypress](https://github.com/cypress-io/eslint-plugin-cypress) y [Jest DOM](https://github.com/testing-library/eslint-plugin-jest-dom).

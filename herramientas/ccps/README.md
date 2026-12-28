# Cómo comprobamos las reglas de ESLint en CicloHub

**¿Cómo sabemos que ESLint impediría importar MongoDB desde el dominio si todavía nadie ha cometido ese error?** [`probar-reglas.mjs`](./probar-reglas.mjs) crea ejemplos temporales que reproducen esa situación y comprueba qué regla se activa. También incluye ejemplos permitidos para detectar si la configuración es demasiado restrictiva.

| Pregunta                                                | Comando                                                  |
| ------------------------------------------------------- | -------------------------------------------------------- |
| ¿El código actual cumple las reglas?                    | `npm run lint` dentro del backend o frontend             |
| ¿Las reglas detectan los problemas que queremos evitar? | `node herramientas/ccps/probar-reglas.mjs` desde la raíz |

## Cómo ejecutarlo

En Linux o WSL, abre una terminal en la raíz del repositorio, donde están `.nvmrc` y `ciclohub-equipo6/`. Usa la versión de Node del proyecto con `nvm use`. Si acabas de clonar el repositorio o han cambiado las dependencias, instálalas en ambas aplicaciones.

```bash
(cd ciclohub-equipo6/backend && npm ci)
(cd ciclohub-equipo6/frontend && npm ci)
```

Para ejecutar la comprobación basta con estos comandos. El segundo muestra el código de salida del primero.

```bash
node herramientas/ccps/probar-reglas.mjs
echo $?
```

No hace falta levantar Docker, NestJS ni el navegador. ESLint analiza el texto de los ejemplos sin ejecutar su lógica.

## Por qué aparece OK junto a un error

**`OK` significa que el resultado coincide con lo esperado.** Estas dos líneas indican que la comprobación ha funcionado.

```text
OK apps/usuarios/src/core/application/reservar.ts válido
OK apps/usuarios/src/core/domain/bad-nest.ts boundaries/dependencies
```

- En `reservar.ts`, el caso de uso importa la interfaz `Repo` desde `core/ports`. La arquitectura permite esa dependencia y ESLint no emite diagnósticos.
- En `bad-nest.ts`, el dominio importa `@nestjs/common`. Esperamos que `boundaries/dependencies` lo rechace porque queremos que las reglas de negocio sean independientes de NestJS.

Si desactiváramos por error la protección del dominio, el segundo ejemplo pasaría inadvertido. El programa mostraría `esperado [ 'boundaries/dependencies' ] obtenido []` y terminaría con un código distinto de cero. También fallaría si apareciera una regla adicional inesperada.

## Qué cubren los 39 casos

Cada caso corresponde a un archivo temporal. Una dependencia circular entre dos archivos cuenta como dos casos porque comprobamos el diagnóstico en ambos extremos.

| Resultado previsto por archivo            | Backend | Frontend | Ejemplo                                                                               |
| ----------------------------------------- | ------: | -------: | ------------------------------------------------------------------------------------- |
| Sin diagnósticos                          |      11 |        3 | Una prueba del DOM usa `toBeDisabled()`.                                              |
| `boundaries/dependencies`                 |      12 |        0 | Préstamos importa directamente código de Usuarios.                                    |
| `import-x/no-cycle`                       |       2 |        4 | El módulo A importa B y B importa A.                                                  |
| `@typescript-eslint/no-floating-promises` |       1 |        3 | Se crea una promesa y se ignora su resultado.                                         |
| `eqeqeq`                                  |       1 |        0 | Se compara un precio con `==`.                                                        |
| `cypress/no-unnecessary-waiting`          |       0 |        1 | Una prueba espera cinco segundos con `cy.wait(5000)`.                                 |
| `jest-dom/prefer-enabled-disabled`        |       0 |        1 | Se consulta el atributo `disabled` en vez de expresar el estado con `toBeDisabled()`. |
| **Total**                                 |  **27** |   **12** | **14 archivos válidos y 25 con infracciones deliberadas**                             |

La ejecución de referencia produjo 39 coincidencias. Para confirmar una nueva ejecución, comprueba que aparecen las líneas `backend 27 casos comprobados` y `frontend 12 casos comprobados` y que **`echo $?` devuelve `0`**. Los contadores por sí solos indican cuántos archivos se revisaron, incluso si hubo diferencias.

## Cómo funciona por dentro

1. **Define las expectativas.** El objeto `samples` asocia cada ruta a un fragmento de código y a la lista de reglas que esperamos detectar. `ok` equivale a una lista vacía.
2. **Reproduce el proyecto.** La función `check` crea una carpeta temporal por aplicación. Copia `eslint.config.mjs`, `tsconfig.json` y `package.json`, y enlaza las dependencias instaladas en `node_modules`.
3. **Escribe los ejemplos.** Conserva las rutas del proyecto porque ESLint distingue el dominio, la infraestructura y los tests por su ubicación. Crear archivos reales permite resolver las importaciones y seguir un ciclo entre módulos.
4. **Ejecuta ESLint.** Lanza el ESLint local de cada aplicación y recoge los diagnósticos en JSON. En este paso interno espera el código `1` porque ambos grupos contienen errores deliberados.
5. **Compara y limpia.** Para cada archivo contrasta los identificadores de las reglas con la lista esperada. Para los ciclos compara `no-cycle` tras retirar el prefijo `import-x/` o `import/`. Comprueba que se han recibido todos los archivos y elimina la carpeta temporal en `finally`.

## Justificación

> Probamos la configuración de ESLint con ejemplos que deberían aceptarse y otros que deberían rechazarse. Por ejemplo, un caso de uso puede importar un puerto, pero no el repositorio concreto de MongoDB. El programa comprueba que el primero pasa y que el segundo falla por la regla de arquitectura prevista. Así detectamos si un cambio en la configuración deja pasar una dependencia prohibida o bloquea una permitida.

**¿Por qué comprobar la regla exacta?** Si el ejemplo fallara porque la ruta no existe, ESLint podría señalar `import-x/no-unresolved`. Un simple recuento de errores daría una falsa sensación de éxito. Comprobar el identificador permite distinguir un problema de resolución de una infracción de arquitectura.

**¿Qué queda fuera?** Estos 39 casos cubren una selección de reglas. Para comprobar, por ejemplo, que un usuario con un alquiler activo no puede reservar otra bicicleta, hay que ejecutar pruebas del comportamiento de la aplicación. Los ejemplos de Cypress y Jest DOM tampoco abren un navegador ni ejecutan los asertos.

## Cuándo repetirlo

Conviene ejecutarlo al cambiar las reglas, actualizar los plugins o reorganizar los microservicios. Si aparece una diferencia, revisa la ruta, la regla esperada y la obtenida antes de cambiar el ejemplo. Si la nueva política es intencionada, actualiza el caso y su justificación en la misma PR.

Consulta la [guía de análisis estático](../../docs/ccps/analisis-estatico.md) para ver las decisiones de diseño y las configuraciones de [backend](../../ciclohub-equipo6/backend/eslint.config.mjs) y [frontend](../../ciclohub-equipo6/frontend/eslint.config.mjs).

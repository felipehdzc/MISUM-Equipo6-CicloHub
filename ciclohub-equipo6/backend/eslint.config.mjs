import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import imports from 'eslint-plugin-import-x';
import boundaries from 'eslint-plugin-boundaries';

// Selección inspirada en Airbnb y adaptada a CicloHub. El formato lo decide Prettier.
const airbnbRules = {
  // 1. Variables y mutaciones
  'no-var': 'error',
  'prefer-const': 'error',
  'no-shadow': 'error',
  'no-use-before-define': ['error', { functions: false }],
  'no-param-reassign': ['error', { props: true }],

  // 2. Condiciones y retornos
  eqeqeq: ['error', 'always'],
  'no-nested-ternary': 'error',
  'no-unneeded-ternary': 'error',
  'no-else-return': ['error', { allowElseIf: false }],
  'no-lonely-if': 'error',
  'default-case-last': 'error',
  'no-return-assign': ['error', 'always'],

  // 3. Objetos, funciones y cadenas
  'object-shorthand': 'error',
  'prefer-object-spread': 'error',
  'array-callback-return': 'error',
  'prefer-arrow-callback': 'error',
  'prefer-rest-params': 'error',
  'prefer-spread': 'error',
  'prefer-template': 'error',
  'default-param-last': 'error',

  // 4. Errores difíciles de ver en una revisión
  'no-eval': 'error',
  'no-new-func': 'error',
  'no-implied-eval': 'error',
  'no-new-wrappers': 'error',
  'no-extend-native': 'error',
  'no-self-compare': 'error',
  'no-template-curly-in-string': 'error',
  'no-promise-executor-return': 'error',

  // 5. Legibilidad y mantenimiento
  'no-console': 'warn',
  'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
  'no-plusplus': 'error',
  'no-multi-assign': 'error',
};

// En TypeScript, sustituimos las comprobaciones que tienen una variante específica.
const tsRules = {
  ...airbnbRules,
  'no-shadow': 'off',
  '@typescript-eslint/no-shadow': 'error',
  'no-use-before-define': 'off',
  '@typescript-eslint/no-use-before-define': ['error', { functions: false }],
  'default-param-last': 'off',
  '@typescript-eslint/default-param-last': 'error',
  'no-implied-eval': 'off',
  '@typescript-eslint/no-implied-eval': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
  '@typescript-eslint/no-unused-vars': ['error', { args: 'all', argsIgnorePattern: '^_' }],
};

const tsFiles = ['apps/**/*.ts'];
const resolver = { typescript: { project: `${import.meta.dirname}/tsconfig.json` } };

const moduleChecks = {
  files: tsFiles,
  plugins: { 'import-x': imports },
  settings: {
    'import-x/extensions': ['.js', '.ts', '.mjs', '.cjs', '.mts', '.cts'],
    'import-x/parsers': { '@typescript-eslint/parser': ['.ts', '.mts', '.cts'] },
    'import-x/resolver': resolver,
    'import/resolver': resolver, // Boundaries utiliza esta clave.
  },
  rules: {
    'import-x/no-unresolved': 'error',
    'import-x/no-self-import': 'error',
    'import-x/no-cycle': ['error', { ignoreExternal: true }],
  },
};

// Cada aplicación es un elemento. Las categorías describen el papel de cada archivo.
const layers = {
  domain: ['domain'],
  ports: ['domain', 'ports'],
  application: ['domain', 'ports', 'application'],
  infrastructure: ['domain', 'ports', 'application', 'infrastructure'],
  composition: ['domain', 'ports', 'application', 'infrastructure', 'composition'],
  test: ['domain', 'ports', 'application', 'infrastructure', 'composition', 'test'],
};

// Cada capa solo puede depender de capas más profundas o de elementos externos.
// ej:la capa de infraestructura puede depender de la capa de aplicación, pero no al revés.
const architecture = {
  files: ['apps/**/*.ts'],
  plugins: { boundaries },
  settings: {
    'boundaries/root-path': import.meta.dirname,
    'boundaries/elements': [
      { type: 'app', pattern: 'apps/*', capture: ['service'], partialMatch: false },
    ],
    'boundaries/files': [
      // Una prueba junto a una entidad sigue siendo una prueba.
      { pattern: 'apps/*/src/**/*.{spec,test,e2e-spec}.ts', category: 'test', stopMatching: true },
      { pattern: 'apps/*/test/**/*.ts', category: 'test' },
      { pattern: 'apps/{usuarios,prestamos}/src/core/domain/**/*.ts', category: 'domain' },
      { pattern: 'apps/{usuarios,prestamos}/src/core/ports/**/*.ts', category: 'ports' },
      {
        pattern: 'apps/{usuarios,prestamos}/src/core/application/**/*.ts',
        category: 'application',
      },
      { pattern: 'apps/*/src/infrastructure/**/*.ts', category: 'infrastructure' },
      // Archivos de ejemplo de Nest que aún viven en la raíz de src.
      { pattern: 'apps/*/src/app.{controller,service}.ts', category: 'infrastructure' },
      { pattern: 'apps/*/src/{main,app.module}.ts', category: 'composition' },
    ],
  },
  rules: {
    'boundaries/dependencies': [
      'error',
      {
        default: 'disallow',
        checkInternals: true,
        checkUnknownLocals: true,
        checkAllOrigins: true,
        policies: [
          ...Object.entries(layers).map(([source, targets]) => ({
            from: { file: { categories: source } },
            allow: {
              to: {
                element: {
                  type: 'app',
                  captured: { service: '{{ from.element.captured.service }}' },
                },
                file: { categories: targets },
              },
            },
          })),
          // NestJS, persistencia y mensajería se conectan fuera del núcleo.
          {
            from: { file: { categories: ['infrastructure', 'composition', 'test'] } },
            allow: { to: { module: { origin: ['external', 'core'] } } },
          },
        ],
      },
    ],
  },
};

export default defineConfig(
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'coverage/**',
      'reports/**',
      '.scannerwork/**',
      '.stryker-tmp/**',
    ],
  },
  moduleChecks,
  {
    files: tsFiles,
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      globals: globals.node,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: tsRules,
  },
  {
    files: ['apps/*/src/**/*.{spec,test,e2e-spec}.ts', 'apps/*/test/**/*.ts'],
    languageOptions: { globals: globals.jest },
  },
  architecture,
  // al final para desactivar las reglas que entrarían en conflicto con Prettier.
  eslintConfigPrettier,
);

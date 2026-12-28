import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import cypress from 'eslint-plugin-cypress';
import jestDom from 'eslint-plugin-jest-dom';
import imports from 'eslint-plugin-import-x';

// Reglas adaptadas a Airbnb y CicloHub.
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

const tsFiles = ['src/**/*.ts', 'test/**/*.ts', 'cypress/**/*.ts'];
const resolver = { typescript: { project: `${import.meta.dirname}/tsconfig.json` } };

const moduleChecks = {
  files: [...tsFiles, 'public/js/**/*.js', 'test/dom/**/*.js', 'cypress/**/*.js'],
  plugins: { 'import-x': imports },
  settings: {
    'import-x/extensions': ['.js', '.ts', '.mjs', '.cjs', '.mts', '.cts'],
    'import-x/parsers': { '@typescript-eslint/parser': ['.ts', '.mts', '.cts'] },
    'import-x/resolver': resolver,
  },
  rules: {
    'import-x/no-unresolved': 'error',
    'import-x/no-self-import': 'error',
    'import-x/no-cycle': ['error', { ignoreExternal: true }],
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
      'cypress/screenshots/**',
      'cypress/videos/**',
      'cypress/downloads/**',
      'public/vendor/**',
    ],
  },
  moduleChecks,
  {
    files: tsFiles,
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: tsRules,
  },
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],
    ignores: ['test/dom/**'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['public/js/**/*.js', 'test/dom/**/*.js', 'cypress/**/*.js'],
    extends: [js.configs.recommended],
    rules: airbnbRules,
  },
  {
    files: ['public/js/**/*.js'],
    languageOptions: { globals: globals.browser },
    rules: { 'no-alert': 'warn' },
  },
  {
    files: ['src/**/*.{spec,test}.ts', 'test/**/*.ts'],
    languageOptions: { globals: globals.jest },
  },
  {
    files: ['test/dom/**/*.{js,ts}'],
    extends: [jestDom.configs['flat/recommended']],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
  },
  {
    files: ['cypress/**/*.{js,ts}'],
    extends: [cypress.configs.recommended],
  },
  // Debe ir al final para desactivar las reglas que entrarían en conflicto con Prettier.
  eslintConfigPrettier,
);

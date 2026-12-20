import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import cypress from 'eslint-plugin-cypress';
import jestDom from 'eslint-plugin-jest-dom';

// Reglas adaptadas de la guía de estilo de Airbnb
const airbnbRules = {
  // Variables y constantes
  'no-var': 'error',
  'prefer-const': 'error',

  // Comparaciones y expresiones
  eqeqeq: ['error', 'always'],
  'no-nested-ternary': 'error',
  'no-else-return': 'error',
  'no-plusplus': 'error',

  // Objetos y funciones
  'object-shorthand': 'error',
  'no-param-reassign': ['error', { props: true }],
  'array-callback-return': 'error',

  // Cadenas de texto
  'prefer-template': 'error',

  // Importaciones
  'no-duplicate-imports': 'error',

  // Buenas prácticas
  'no-eval': 'error',
  'no-new-wrappers': 'error',
  'no-console': 'warn',
};

export default defineConfig(
  // Archivos generados y dependencias
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'coverage/**',
      'reports/**',
      'cypress/screenshots/**',
      'cypress/videos/**',
      'cypress/downloads/**',
      'public/vendor/**',
    ],
  },

  // TypeScript y NestJS
  {
    files: ['src/**/*.ts', 'test/**/*.ts'],

    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],

    languageOptions: {
      globals: {
        ...globals.node,
      },

      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },

    rules: {
      ...airbnbRules,

      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',

      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
        },
      ],
    },
  },

  // JavaScript del navegador
  {
    files: ['public/js/**/*.js'],

    extends: [js.configs.recommended],

    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',

      globals: {
        ...globals.browser,
      },
    },

    rules: {
      ...airbnbRules,
      'no-alert': 'warn',
      'no-debugger': 'error',
    },
  },

  // Pruebas unitarias y de integración
  {
    files: ['src/**/*.spec.ts', 'test/**/*.spec.ts', 'test/**/*.e2e-spec.ts', 'test/**/*.test.ts'],

    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },

  // Pruebas del DOM
  {
    files: ['test/dom/**/*.{js,ts}'],

    extends: [jestDom.configs['flat/recommended']],

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.jest,
      },
    },
  },

  // JavaScript de las pruebas del DOM
  {
    files: ['test/dom/**/*.js'],

    extends: [js.configs.recommended],

    rules: {
      ...airbnbRules,
    },
  },

  // Pruebas Cypress
  {
    files: ['cypress/**/*.{js,ts}'],

    extends: [cypress.configs.recommended],

    rules: {
      ...airbnbRules,
    },
  },

  // Soporte para Cypress con TypeScript
  {
    files: ['cypress/**/*.ts'],

    extends: [tseslint.configs.recommended],
  },

  // Evitar conflictos de formato
  eslintConfigPrettier,
);

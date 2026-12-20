import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';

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
  {
    ignores: ['node_modules/**', 'dist/**', 'coverage/**'],
  },

  {
    files: ['**/*.ts'],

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

  {
    files: ['**/*.spec.ts', '**/*.e2e-spec.ts'],

    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },
  eslintConfigPrettier,
);

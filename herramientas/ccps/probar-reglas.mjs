// Los casos viven en un directorio temporal con su propio tsconfig.
import {
  mkdtempSync,
  writeFileSync,
  mkdirSync,
  symlinkSync,
  copyFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, relative, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";

const temp = mkdtempSync(join(tmpdir(), "ciclohub-eslint-"));
const arch = "boundaries/dependencies";
const promise = "@typescript-eslint/no-floating-promises";
const localCycle = "no-cycle";
const ok = [];
const samples = {
  backend: {
    "apps/usuarios/src/core/domain/id.ts": ["export type Id = string;", ok],
    "apps/usuarios/src/core/domain/nested/user.ts": [
      "import type { Id } from '../id'; export type User = { id: Id };",
      ok,
    ],
    "apps/usuarios/src/core/ports/repo.ts": [
      "import type { Id } from '../domain/id'; export interface Repo { get(id: Id): Promise<string> }",
      ok,
    ],
    "apps/usuarios/src/core/application/reservar.ts": [
      "import type { Repo } from '../ports/repo'; export const reservar = (repo: Repo) => repo.get('1');",
      ok,
    ],
    "apps/usuarios/src/infrastructure/repositories/mongo.ts": [
      "import type { Repo } from '../../core/ports/repo'; export type MongoRepo = Repo;",
      ok,
    ],
    "apps/usuarios/src/infrastructure/controllers/user.ts": [
      "export { reservar } from '../../core/application/reservar';",
      ok,
    ],
    "apps/usuarios/src/app.module.ts": [
      "import '@nestjs/common'; import './infrastructure/controllers/user';",
      ok,
    ],
    "apps/usuarios/src/main.ts": ["import './app.module';", ok],
    "apps/usuarios/test/app.e2e-spec.ts": ["import '../src/app.module';", ok],
    "apps/usuarios/src/core/domain/id.spec.ts": [
      "import '../../infrastructure/controllers/user';",
      ok,
    ],
    "apps/usuarios/src/core/domain/native.ts": ["import 'node:fs';", [arch]],
    "apps/usuarios/src/core/domain/relative.ts": [
      "import './nested/../../../infrastructure/repositories/mongo';",
      [arch],
    ],
    "apps/usuarios/src/core/domain/bad.ts": [
      "import '../../infrastructure/repositories/mongo';",
      [arch],
    ],
    "apps/usuarios/src/core/domain/bad-port.ts": [
      "import '../ports/repo';",
      [arch],
    ],
    "apps/usuarios/src/core/domain/bad-nest.ts": [
      "import '@nestjs/common';",
      [arch],
    ],
    "apps/usuarios/src/core/application/bad.ts": [
      "export type { MongoRepo } from '../../infrastructure/repositories/mongo';",
      [arch],
    ],
    "apps/usuarios/src/core/ports/bad.ts": [
      "import '../application/reservar';",
      [arch],
    ],
    "apps/usuarios/src/infrastructure/services/bad.ts": [
      "import '../../app.module';",
      [arch],
    ],
    "apps/usuarios/src/infrastructure/services/bad-test.ts": [
      "import '../../core/domain/id.spec';",
      [arch],
    ],
    "apps/prestamos/src/core/domain/bad.ts": [
      "import '../../../../usuarios/src/core/domain/id';",
      [arch],
    ],
    "apps/pasarela/src/infrastructure/controllers/bad.ts": [
      "import '../../../../usuarios/src/infrastructure/controllers/user';",
      [arch],
    ],
    "apps/prestamos/test/bad.spec.ts": [
      "import '../../usuarios/src/app.module';",
      [arch],
    ],
    "apps/usuarios/src/core/domain/a.ts": [
      "import { b } from './b'; export const a = (): number => b();",
      [localCycle],
    ],
    "apps/usuarios/src/core/domain/b.ts": [
      "import { a } from './a'; export const b = (): number => a();",
      [localCycle],
    ],
    "apps/usuarios/src/core/domain/async.ts": [
      "Promise.resolve(1);",
      [promise],
    ],
    "apps/usuarios/src/core/domain/valid.ts": [
      "export const save = () => Promise.resolve(1);",
      ok,
    ],
    "apps/usuarios/src/core/domain/price.ts": [
      "export const valid = (price: number) => price == 1;",
      ["eqeqeq"],
    ],
  },
  frontend: {
    "cypress/e2e/save.cy.ts": ["Promise.resolve(1);", [promise]],
    "test/dom/modal.test.ts": ["Promise.resolve(1);", [promise]],
    "src/save.ts": ["Promise.resolve(1);", [promise]],
    "src/a.ts": [
      "import { b } from './b'; export const a = (): number => b();",
      [localCycle],
    ],
    "src/b.ts": [
      "import { a } from './a'; export const b = (): number => a();",
      [localCycle],
    ],
    "public/js/a.js": [
      "import { b } from './b.js'; export const a = () => b();",
      [localCycle],
    ],
    "public/js/b.js": [
      "import { a } from './a.js'; export const b = () => a();",
      [localCycle],
    ],
    "public/js/page.js": ["document.querySelector('button');", ok],
    "test/dom/login.test.js": [
      "test('login', () => { const boton = screen.getByRole('button'); expect(boton).toHaveAttribute('disabled'); });",
      ["jest-dom/prefer-enabled-disabled"],
    ],
    "test/dom/logout.test.js": [
      "test('logout', () => { const boton = screen.getByRole('button'); expect(boton).toBeDisabled(); });",
      ok,
    ],
    "cypress/e2e/login.cy.js": [
      "it('login', () => { cy.visit('/login'); cy.wait(5000); });",
      ["cypress/no-unnecessary-waiting"],
    ],
    "cypress/e2e/valid.cy.js": [
      "it('login', () => { cy.get('button').should('be.visible'); });",
      ok,
    ],
  },
};

function check(project, cases) {
  const base = resolve("ciclohub-equipo6", project);
  const cwd = join(temp, project);
  mkdirSync(cwd);
  symlinkSync(join(base, "node_modules"), join(cwd, "node_modules"), "dir");
  for (const name of ["eslint.config.mjs", "tsconfig.json", "package.json"]) {
    copyFileSync(join(base, name), join(cwd, name));
  }
  for (const [file, [code]] of Object.entries(cases)) {
    const dest = join(cwd, file);
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, code + "\n");
  }
  const proc = spawnSync(
    process.execPath,
    [
      join(base, "node_modules/eslint/bin/eslint.js"),
      "--format",
      "json",
      ...Object.keys(cases),
    ],
    { cwd, encoding: "utf8" },
  );
  if (proc.error) throw proc.error;
  if (proc.status !== 1)
    throw new Error(proc.stderr || "Se esperaban infracciones deliberadas.");
  if (proc.stderr) process.stderr.write(proc.stderr);
  const results = JSON.parse(proc.stdout);
  const received = new Set();
  for (const result of results) {
    const file = relative(cwd, result.filePath);
    received.add(file);
    const ids = result.messages.map(
      ({ ruleId, message }) => ruleId?.replace(/^import(-x)?\//, "") ?? message,
    );
    const expected = cases[file][1];
    if (JSON.stringify(ids) !== JSON.stringify(expected)) {
      console.error(
        file,
        "esperado",
        expected,
        "obtenido",
        ids,
        result.messages.map((m) => m.message),
      );
      process.exitCode = 1;
    } else {
      console.log(
        "OK",
        file,
        result.messages.map((m) => m.ruleId).join(", ") || "válido",
      );
    }
  }
  assert.deepEqual(received, new Set(Object.keys(cases)));
  console.log(project, received.size, "casos comprobados");
}
try {
  for (const [project, cases] of Object.entries(samples)) check(project, cases);
} finally {
  // Solo se retira la carpeta temporal. Los enlaces no se siguen al borrarlos.
  rmSync(temp, { recursive: true, force: true });
}

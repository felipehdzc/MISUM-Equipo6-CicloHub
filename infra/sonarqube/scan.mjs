import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const project = process.argv[2];

if (!["backend", "frontend"].includes(project)) {
  throw new Error("El proyecto debe ser backend o frontend.");
}

const envFile = new URL("./.env", import.meta.url);
const config = parseEnv(readFileSync(envFile, "utf8"));

const tokenName = `SONAR_${project.toUpperCase()}_TOKEN`;
const token = config[tokenName];
const host = config.SONAR_HOST_URL;

if (!host || !token) {
  throw new Error(
    `Configura SONAR_HOST_URL y ${tokenName} en infra/sonarqube/.env`,
  );
}

console.log(`Iniciando análisis de SonarQube para ${project}...`);

const result = spawnSync(process.execPath, ["--run", "sonar:scan"], {
  stdio: "inherit",
  env: {
    ...process.env,
    SONAR_HOST_URL: host,
    SONAR_TOKEN: token,
  },
});

if (result.error) {
  throw result.error;
}

process.exitCode = result.status ?? 1;

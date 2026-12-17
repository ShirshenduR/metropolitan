import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".github/**",
    ".next/**",
    "out/**",
    "dist/**",
    "node_modules/**",
    ".swiftcache/**",
    "next-env.d.ts",
    "backend/**",
  ]),
]);

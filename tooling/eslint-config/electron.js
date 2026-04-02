import globals from "globals";
import { config as baseConfig } from "./base.js";

/**
 * ESLint config for Electron main/preload processes.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const config = [
  ...baseConfig,
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      "no-console": "off",
    },
  },
];

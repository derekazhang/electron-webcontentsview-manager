import globals from "globals";
import pluginVue from "eslint-plugin-vue";
import vueParser from "vue-eslint-parser";
import tseslint from "typescript-eslint";
import { config as baseConfig } from "./base.js";

/**
 * ESLint config for Vue 3 + TypeScript projects.
 *
 * @type {import("eslint").Linter.Config[]}
 */
export const config = [
  ...baseConfig,
  ...pluginVue.configs["flat/recommended"],
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tseslint.parser,
        sourceType: "module",
        ecmaVersion: "latest",
      },
      globals: {
        ...globals.browser,
      },
    },
  },
  {
    rules: {
      "vue/one-component-per-file": "off",
      "vue/require-default-prop": "off",
    },
  },
];

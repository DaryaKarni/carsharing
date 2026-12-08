import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import globals from "globals";

module.exports = [
  {
    ignores: ["node_modules/**"],
  },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
  },
  prettier,
];

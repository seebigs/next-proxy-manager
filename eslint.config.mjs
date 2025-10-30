import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import js from "@eslint/js";

export default defineConfig([
    {
        files: ["**/*.{js,mjs,cjs}"],
        plugins: { js },
        extends: ["js/recommended"],
        languageOptions: { globals: globals.browser },
    },
    globalIgnores([
        "node_modules/*",
        "test/test-app/.next/*",
        "test/server*",
        "test/specs/*",
    ]),
]);

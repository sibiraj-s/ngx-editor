// @ts-check
import tseslint from "typescript-eslint";
import angular from "angular-eslint";
import pegasus from "eslint-config-pegasus";

export default tseslint.config(
  {
    files: ["**/*.ts"],
    extends: [
      pegasus.configs.default,
      ...pegasus.configs.typescript,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // components update state from ProseMirror callbacks outside Angular's knowledge,
      // so they are explicitly `Eager` until they are refactored to signals
      "@angular-eslint/prefer-on-push-component-change-detection": "off",
      "no-plusplus": "off",
      "@typescript-eslint/max-params": [
        "error",
        {
          max: 4,
        },
      ],
      "@angular-eslint/directive-selector": [
        "error",
        {
          type: "attribute",
          prefix: "ngx",
          style: "camelCase",
        },
      ],
      "@angular-eslint/component-selector": [
        "error",
        {
          type: "element",
          prefix: "ngx",
          style: "kebab-case",
        },
      ],
    },
  },
  {
    files: ["projects/demo/**/*.ts"],
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        {
          type: "attribute",
          prefix: "app",
          style: "camelCase",
        },
      ],
      "@angular-eslint/component-selector": [
        "error",
        {
          type: "element",
          prefix: "app",
          style: "kebab-case",
        },
      ],
    },
  },
  {
    // describe > describe > it already uses three levels, and ESLint 10 counts nested callbacks accurately
    files: ["**/*.spec.ts"],
    rules: {
      "max-nested-callbacks": ["error", 4],
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
    rules: {},
  },
  {
    files: ["scripts/**/*.js"],
    extends: [
      pegasus.configs.default,
      pegasus.configs.node,
    ],
    rules: {},
  },
  {
    files: [
      "docs/**/*.ts",
      "docs/**/*.tsx"
    ],
    extends: [
      pegasus.configs.default,
      pegasus.configs.typescript,
      pegasus.configs.react,
    ],
  },
  {
    files: [
      "scripts/**/*.js"
    ],
    extends: [
      pegasus.configs.default,
      pegasus.configs.node,
      pegasus.configs.browser,
    ],
    rules: {
      "no-console": "off"
    }
  }
);

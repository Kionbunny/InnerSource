module.exports = {
  env: {
    node: true,
    es2021: true,
    jest: true,
    commonjs: true,
  },
  extends: "eslint:recommended",
  parserOptions: {
    ecmaVersion: 2021,
    sourceType: "commonjs",
  },
  rules: {
    "no-console": "off", // Allow console in Node.js
    "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    "no-undef": "error",
    "prefer-const": "error",
    "no-var": "error",
  },
};

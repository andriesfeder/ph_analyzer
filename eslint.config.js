const { defineConfig } = require("eslint/config");
const eslintPluginPrettierRecommended = require("eslint-plugin-prettier/recommended");

module.exports = defineConfig([
  eslintPluginPrettierRecommended,
  {
    ignores: ["dist/*", "server_dist/*", "node_modules/*"],
  },
]);

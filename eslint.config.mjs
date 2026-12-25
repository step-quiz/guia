// ESLint (flat config), dev-only: `npm run lint` (npx eslint@9; nothing is installed in the repo). Audit v39 C3.
// No plugin or package is imported, so it works without node_modules: the browser's and Node's globals are listed here.
const navegador = Object.fromEntries(
  (
    "window document location history localStorage sessionStorage navigator fetch setTimeout clearTimeout setInterval " +
    "clearInterval requestAnimationFrame cancelAnimationFrame matchMedia getComputedStyle console crypto btoa atob URL " +
    "URLSearchParams AbortController CompressionStream DecompressionStream TextEncoder TextDecoder Response Blob " +
    "HTMLElement Event MutationObserver ResizeObserver structuredClone queueMicrotask performance Node NodeFilter DOMParser CSS parent"
  )
    .split(/\s+/)
    .map((g) => [g, "readonly"])
);
const node = Object.fromEntries(
  "require module process __dirname __filename Buffer btoa atob console setTimeout clearTimeout URL TextEncoder TextDecoder Response Blob CompressionStream DecompressionStream crypto structuredClone"
    .split(" ")
    .map((g) => [g, "readonly"])
);
const regles = {
  "no-undef": "error",
  "no-unused-vars": [
    "error",
    { args: "after-used", caughtErrors: "all", argsIgnorePattern: "^_", ignoreRestSiblings: true },
  ],
  "no-use-before-define": ["warn", { functions: false, classes: true, variables: true }],
  "no-shadow": "warn",
  eqeqeq: ["error", "always"],
  "prefer-const": "error",
  "no-var": "error",
  complexity: ["warn", 30],
};
export default [
  { ignores: ["vendor/**", "prototip/**", "node_modules/**"] },
  {
    files: ["js/**/*.js"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: navegador },
    rules: regles,
  },
  {
    files: ["tests/**/*.js"],
    languageOptions: { ecmaVersion: 2023, sourceType: "commonjs", globals: node },
    rules: regles,
  },
  {
    files: ["tests/**/*.mjs", "scripts/**/*.mjs", "*.mjs"],
    languageOptions: { ecmaVersion: 2023, sourceType: "module", globals: node },
    rules: regles,
  },
];

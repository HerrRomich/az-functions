---
applyTo: "packages/utilities/test-utilities/**"
---

# `@utilities/test-utilities`

Private, shared **test-only** helpers used across the other packages' Vitest suites. Must stay free of
test-runner imports (use the Vitest globals only inside the consuming packages). Built with plain
`tsc --build` (no webpack) since it only needs to ship type-checked JS + `.d.ts` files for other workspace
packages to consume via `workspace:*`.


/**
 * No-op replacement for the `server-only` package.
 *
 * Vitest runs in a Node context where importing `server-only` throws. Because
 * the test suite imports server-bound modules (e.g. billing access), this file
 * is mapped to the bare specifier in `vitest.config.ts`.
 */
export {};

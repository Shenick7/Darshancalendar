// The few Node APIs vite.config.ts uses at build time, declared here so the
// project needs no extra type package.
declare module 'node:fs' {
  export function writeFileSync(path: string, data: string): void
  export function mkdirSync(path: string, options?: { recursive?: boolean }): void
}
declare module 'node:path' {
  export function join(...parts: string[]): string
}

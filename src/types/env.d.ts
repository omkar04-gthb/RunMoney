/// <reference types="vite/client" />

declare module 'path' {
  interface Path {
    resolve(...paths: string[]): string;
  }
  const path: Path;
  export default path;
  export function resolve(...paths: string[]): string;
}

declare const __dirname: string;

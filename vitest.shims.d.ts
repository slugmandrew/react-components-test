/// <reference types="@vitest/browser-playwright" />

// CSS-only font packages imported for their side effects; they ship no type declarations, so
// declare them as bare modules to satisfy the typecheck (the bundler resolves the actual CSS).
declare module "@fontsource-variable/dm-sans"
declare module "@fontsource/dm-mono"

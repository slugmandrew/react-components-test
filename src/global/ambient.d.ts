// Ambient declarations for side-effect-only imports that ship no type
// declarations. The @fontsource* packages are imported purely for their CSS
// side effects; without these, TypeScript 6's `noUncheckedSideEffectImports`
// default flags the bare imports as errors.
declare module "@fontsource/*"
declare module "@fontsource-variable/*"

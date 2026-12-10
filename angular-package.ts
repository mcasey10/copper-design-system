// The entry of the Angular package, copper-angular, for ng-packagr (angular/ng-package.json; `npm run package`). It
// exports exactly what angular/src/index.ts exports. It sits at the repository's root because ng-packagr compiles
// only what lies under its entry file's folder, and the components import their definitions from definitions/, beside
// angular/: from here both are inside, so the package is built from one set of definitions, never a copy. The
// package's type declarations come out as one file, so nothing of this layout shows in the package.
export * from "./angular/src/index";

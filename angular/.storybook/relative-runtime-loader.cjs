// Storybook's build: no local path in the built files. Angular's build adds an import of Babel's runtime helpers (its
// async-to-generator helper) by the helper's absolute path on the machine that builds, and webpack names the import's
// variable after that path, so the bundles would carry the build folder's path. This loader, run after Angular's own
// (main.ts adds it with enforce "post"), rewrites each such import to a path relative to the importing file: the same
// file, so the bundle runs the same code, with no local path in its names. It changes nothing else.
const path = require("node:path");

// A quoted absolute path (a drive or a leading slash, with \, \\ or / between its parts) into node_modules/@babel/runtime.
const ABSOLUTE_RUNTIME = /(["'])((?:[A-Za-z]:)?(?:\\\\|\\|\/)(?:[^"'\n]*?(?:\\\\|\\|\/))?node_modules(?:\\\\|\\|\/)@babel(?:\\\\|\\|\/)runtime(?:\\\\|\\|\/)[^"'\n]+)\1/g;

module.exports = function relativeRuntime(source) {
  const from = path.dirname(this.resourcePath);
  return source.replace(ABSOLUTE_RUNTIME, (_, quote, written) => {
    const absolute = written.replace(/\\\\/g, "\\");
    let relative = path.relative(from, absolute).split(path.sep).join("/");
    if (!relative.startsWith(".")) relative = `./${relative}`;
    return `${quote}${relative}${quote}`;
  });
};

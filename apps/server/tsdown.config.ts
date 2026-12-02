import { defineConfig } from "tsdown";

// Bundle the workspace packages (they ship TypeScript source); keep npm dependencies external.
export default defineConfig({
  entry: ["src/index.ts"],
  format: "esm",
  platform: "node",
  target: "node22",
  outDir: "dist",
  clean: true,
  noExternal: [/^@Christus-Veritas-Technologies\//],
});

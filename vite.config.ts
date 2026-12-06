import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const cg = process.env.BUILD_TARGET === "cg";

export default defineConfig({
  base: "./",
  define: {
    __BUILD_TARGET__: JSON.stringify(cg ? "cg" : "hub"),
  },
  resolve: cg
    ? undefined
    : {
        alias: {
          "bytebrew-web-sdk": fileURLToPath(new URL("./src/platform/bytebrew-noop.ts", import.meta.url)),
        },
      },
  build: {
    target: "es2022",
    outDir: cg ? "dist-cg" : "dist",
    emptyOutDir: true,
  },
});

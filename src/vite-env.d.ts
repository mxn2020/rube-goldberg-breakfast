/// <reference types="vite/client" />

declare const __BUILD_TARGET__: "hub" | "cg";

interface ImportMetaEnv {
  readonly VITE_BYTEBREW_GAME_ID?: string;
  readonly VITE_BYTEBREW_SDK_KEY?: string;
}

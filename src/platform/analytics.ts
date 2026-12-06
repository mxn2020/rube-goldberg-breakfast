const GAME_ID = (import.meta.env.VITE_BYTEBREW_GAME_ID ?? "").trim();
const SDK_KEY = (import.meta.env.VITE_BYTEBREW_SDK_KEY ?? "").trim();

type Brew = {
  initializeByteBrew(id: string, key: string, version: string): void;
  newCustomEvent(name: string, value?: object): void;
};

let sdk: Brew | null = null;
const queue: Array<[string, Record<string, number>]> = [];

function allowed(): boolean {
  return __BUILD_TARGET__ === "cg" && GAME_ID.length > 0 && SDK_KEY.length > 0;
}

export function initAnalytics(version: string): void {
  if (!allowed()) {
    return;
  }
  void import("bytebrew-web-sdk")
    .then((mod) => {
      const brew = mod.ByteBrew as Brew;
      brew.initializeByteBrew(GAME_ID, SDK_KEY, version);
      sdk = brew;
      for (const [name, value] of queue.splice(0)) {
        send(name, value);
      }
    })
    .catch(() => {
      queue.length = 0;
    });
}

export function track(name: string, value: Record<string, number>): void {
  if (!allowed()) {
    return;
  }
  if (sdk) {
    send(name, value);
    return;
  }
  if (queue.length < 40) {
    queue.push([name, value]);
  }
}

function send(name: string, value: Record<string, number>): void {
  try {
    sdk?.newCustomEvent(name, value);
  } catch {
    /* analytics never breaks the game */
  }
}

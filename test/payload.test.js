import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { afterEach, describe, expect, it } from "vitest";

const PAYLOAD = readFileSync(
  new URL("../payload/index.js", import.meta.url),
  "utf8",
);

let dom;
afterEach(() => dom?.window.close());

/**
 * Loads the payload into jsdom with a storage stub whose reads only resolve
 * when the test calls `flushReads()`, to control the async mount.
 */
function boot(storage = {}) {
  dom = new JSDOM("<!DOCTYPE html><body></body>", {
    url: "https://claude.ai/new",
    runScripts: "outside-only",
  });
  const { window } = dom;
  const pendingReads = [];
  window.chrome = {
    storage: {
      local: {
        get: (defaults) =>
          new Promise((resolve) =>
            pendingReads.push(() => resolve({ ...defaults, ...storage })),
          ),
        set: async () => {},
      },
    },
  };
  window.LLMRegistry = { getActiveProvider: () => ({ name: "Claude" }) };
  window.eval(PAYLOAD);

  const container = () => {
    const el = window.document.createElement("div");
    window.document.body.appendChild(el);
    return el;
  };
  const flushReads = async () => {
    pendingReads.splice(0).forEach((resolve) => resolve());
    await new Promise((resolve) => setTimeout(resolve, 0));
  };
  const gifs = () => window.document.querySelectorAll(".llm-nyan-widget");
  return { window, payload: window.LLMPayload, container, flushReads, gifs };
}

const theme = { background: "#000", text: "#fff" };

describe("gif payload", () => {
  it("shows one GIF per mount", async () => {
    const env = boot();
    env.payload.mount(env.container(), theme);
    await env.flushReads();

    expect(env.gifs()).toHaveLength(1);
  });

  it("shows nothing when unmounted before its settings load", async () => {
    const env = boot();
    env.payload.mount(env.container(), theme);
    env.payload.unmount();
    await env.flushReads();

    expect(env.gifs()).toHaveLength(0);
  });

  it("shows a single GIF after a synchronous remount", async () => {
    const env = boot({
      randomizeGifs: true,
      selectedGifs: ["https://a.example/1.gif", "https://a.example/2.gif"],
    });
    env.payload.mount(env.container(), theme);
    env.payload.unmount();
    env.payload.mount(env.container(), theme);
    await env.flushReads();

    expect(env.gifs()).toHaveLength(1);

    // The only cycle timer is the current one, and unmount clears it.
    expect(env.payload.cycleIntervalId).not.toBeNull();
    env.payload.unmount();
    expect(env.payload.cycleIntervalId).toBeNull();
  });
});

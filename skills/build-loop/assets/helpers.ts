import { execFileSync } from "node:child_process";
import { expect, type Page } from "@playwright/test";

export const fixture = (name: string) => new URL(`../fixtures/${name}`, import.meta.url).pathname;

// Loads the app with its service worker in control, as it is on the phone. Adapt the last
// line to something every screen shows once the app has started.
export async function openApp(page: Page, hash = "#/") {
  await page.goto("/" + hash);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect(page.locator("body")).toBeVisible();
}

// Runs SQL against the e2e server's local database, for state no UI or API creates yet.
export function sql(query: string) {
  const out = execFileSync(
    "npx",
    ["wrangler", "d1", "execute", "<db-name>", "--local", "--persist-to", ".wrangler/e2e-state", "--json", "--command", query],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
  );
  return JSON.parse(out)[0].results as Record<string, unknown>[];
}

// Holds the page's requests whose URL contains `match` until release() is called. Patches
// window.fetch, because page.route doesn't see requests that go through a service worker.
// Call after openApp; a reload undoes it.
export async function holdFetch(page: Page, match: string) {
  await page.evaluate((m) => {
    const w = window as unknown as { __release: () => void; fetch: typeof fetch };
    const real = w.fetch.bind(window);
    let release = () => {};
    const held = new Promise<void>((r) => (release = r));
    w.__release = release;
    w.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      if (String(input instanceof Request ? input.url : input).includes(m)) await held;
      return real(input, init);
    }) as typeof fetch;
  }, match);
  return { release: () => page.evaluate(() => (window as unknown as { __release: () => void }).__release()) };
}

// Example: a button must stay busy until its request finishes.
//   const hold = await holdFetch(page, "/api/import");
//   await page.getByRole("button", { name: "Import" }).click();
//   await expect(page.getByRole("button", { name: "Importing…" })).toBeDisabled();
//   await hold.release();
//   await expect(page.getByText("Imported")).toBeVisible();

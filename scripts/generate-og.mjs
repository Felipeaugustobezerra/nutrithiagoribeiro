import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

// The original photo is embedded locally: no server or external requests needed.
const photo = await readFile(
  new URL("../public/image/image2.webp", import.meta.url),
);
const template = await readFile(
  new URL("./assets/og-card.html", import.meta.url),
  "utf8",
);
const html = template.replace(
  "__PHOTO_DATA_URL__",
  `data:image/webp;base64,${photo.toString("base64")}`,
);
const destination = fileURLToPath(
  new URL("../public/og-image.jpg", import.meta.url),
);
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  headless: true,
});

try {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    javaScriptEnabled: false,
  });
  await context.route(/^https?:\/\//, (route) => route.abort());
  const page = await context.newPage();
  await page.setContent(html, { waitUntil: "load" });
  await page.locator("img").evaluate((image) => image.decode());
  await page.evaluate(() => document.fonts.ready);

  const fits = await page.locator(".copy, .photo").evaluateAll((elements) =>
    elements.every((element) => {
      const rect = element.getBoundingClientRect();
      return (
        rect.x >= 0 && rect.y >= 0 && rect.right <= 1200 && rect.bottom <= 630
      );
    }),
  );
  assert(fits, "O conteúdo do card precisa caber integralmente em 1200×630");
  const image = await page.screenshot({
    path: destination,
    type: "jpeg",
    quality: 92,
    scale: "css",
  });
  console.log(
    `Card gerado: ${destination} (1200×630, ${(image.length / 1024).toFixed(1)} KiB)`,
  );
} finally {
  await browser.close();
}

import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";
import { chromium, webkit } from "playwright";
import { startStaticServer } from "./lib/static-server.mjs";

// Conservative sampling of the rendered background rectangle, not a WCAG certificate.
const label = process.argv[2] ?? "current";
assert(/^[a-z0-9-]+$/.test(label));
const directory = resolve("test-results/contrast", label);
await mkdir(directory, { recursive: true });
const { server, url } = await startStaticServer();
const results = [];
const luminance = (rgb) =>
  rgb
    .map((value) => {
      const s = value / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    })
    .reduce(
      (sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index],
      0,
    );
let browser;
try {
  for (const [engine, type] of Object.entries({ chromium, webkit })) {
    browser = await type.launch({
      headless: true,
      ...(engine === "chromium" && process.env.PLAYWRIGHT_CHANNEL
        ? { channel: process.env.PLAYWRIGHT_CHANNEL }
        : {}),
    });
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    await page.route("https://www.googletagmanager.com/**", (route) =>
      route.fulfill({ status: 200, body: "" }),
    );
    await page.goto(url);
    await page.waitForTimeout(500);
    const selectors = [
      "h1",
      "main > section:first-of-type p",
      'a[aria-label="Ver resultados"]',
      "#results .group:nth-child(1) h3",
      "#results .group:nth-child(2) h3",
      "#results .group:nth-child(3) h3",
      'header nav[aria-label="Navegação principal"] a[href="#faq"]',
    ];
    for (const [index, selector] of selectors.entries()) {
      const target = page.locator(selector).first();
      if (selector.startsWith("header")) {
        await page
          .locator('img[alt="Thiago Ribeiro"]')
          .evaluate((image) =>
            window.scrollTo(
              0,
              image.getBoundingClientRect().bottom + scrollY - 65,
            ),
          );
      } else {
        await target.evaluate((element) =>
          element.scrollIntoView({ block: "center", behavior: "instant" }),
        );
      }
      await target.evaluate(async (element) => {
        const photo = element.closest(".group")?.querySelector("img");
        if (photo) await photo.decode();
      });
      await page.waitForTimeout(200);
      const details = await target.evaluate((element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 1;
        const context = canvas.getContext("2d");
        context.fillStyle = style.color;
        context.fillRect(0, 0, 1, 1);
        return {
          color: [...context.getImageData(0, 0, 1, 1).data].slice(0, 3),
          fontSize: parseFloat(style.fontSize),
          fontWeight: parseInt(style.fontWeight),
          rect: {
            x: rect.x,
            y: rect.y,
            right: rect.right,
            bottom: rect.bottom,
          },
        };
      });
      await page.screenshot({
        path: resolve(directory, `${engine}-${index}-original.png`),
      });
      await page.evaluate(() => {
        const style = document.createElement("style");
        style.id = "contrast-mask";
        style.textContent =
          "* { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; }";
        document.head.append(style);
      });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await page.waitForTimeout(100);
      const screenshot = await page.screenshot({
        path: resolve(directory, `${engine}-${index}-background.png`),
      });
      await page.evaluate(() =>
        document.getElementById("contrast-mask").remove(),
      );
      const { data, info } = await sharp(screenshot)
        .removeAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });
      const foreground = luminance(details.color);
      let minimum = Infinity;
      for (
        let y = Math.max(0, Math.ceil(details.rect.y) + 2);
        y < Math.min(info.height, Math.floor(details.rect.bottom) - 2);
        y++
      ) {
        for (
          let x = Math.max(0, Math.ceil(details.rect.x) + 2);
          x < Math.min(info.width, Math.floor(details.rect.right) - 2);
          x++
        ) {
          const offset = (y * info.width + x) * info.channels;
          const background = luminance([
            data[offset],
            data[offset + 1],
            data[offset + 2],
          ]);
          minimum = Math.min(
            minimum,
            (Math.max(foreground, background) + 0.05) /
              (Math.min(foreground, background) + 0.05),
          );
        }
      }
      const threshold =
        details.fontSize >= 24 ||
        (details.fontSize >= 18.6667 && details.fontWeight >= 700)
          ? 3
          : 4.5;
      const record = {
        engine,
        selector,
        minimumRatio: Number(minimum.toFixed(2)),
        threshold,
        passesConservativeSample: minimum >= threshold,
        foreground: details.color,
      };
      results.push(record);
      console.log(record);
    }
    await browser.close();
    browser = undefined;
  }
  await writeFile(
    resolve(directory, "summary.json"),
    JSON.stringify(results, null, 2) + "\n",
  );
  if (label !== "before")
    assert(results.every((record) => record.passesConservativeSample));
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}

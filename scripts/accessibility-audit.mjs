import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium, webkit } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { startStaticServer } from "./lib/static-server.mjs";

const label = process.argv[2] ?? "current";
assert(/^[a-z0-9-]+$/.test(label));
const destination = resolve("test-results/accessibility", label);
await mkdir(destination, { recursive: true });
const summary = { label, records: [], errors: [] };
const { server, url } = await startStaticServer();
const engines = { chromium, webkit };
let browser;
try {
  for (const [engine, browserType] of Object.entries(engines)) {
    browser = await browserType.launch({
      headless: true,
      ...(engine === "chromium" && process.env.PLAYWRIGHT_CHANNEL
        ? { channel: process.env.PLAYWRIGHT_CHANNEL }
        : {}),
    });
    const tabKey =
      engine === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
    for (const width of [320, 390, 768, 1440]) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
      });
      const page = await context.newPage();
      page.on("pageerror", (error) =>
        summary.errors.push({ engine, width, message: error.message }),
      );
      await page.route("https://www.googletagmanager.com/**", (route) =>
        route.fulfill({ status: 200, body: "" }),
      );
      await page.goto(url);
      await page.waitForTimeout(1200);
      await page.keyboard.press(tabKey);
      const skipAtStart = page.getByRole("link", {
        name: "Pular para o conteúdo",
        exact: true,
      });
      const firstTabIsSkip =
        (await skipAtStart.count()) === 1 &&
        (await skipAtStart.evaluate(
          (element) => element === document.activeElement,
        ));
      async function scan(state) {
        const report = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        const path = resolve(destination, `${engine}-${width}-${state}`);
        await writeFile(`${path}.json`, JSON.stringify(report, null, 2));
        await writeFile(
          `${path}.aria.yml`,
          await page.locator("body").ariaSnapshot(),
        );
        const record = {
          engine,
          version: browser.version(),
          width,
          state,
          violations: report.violations.map(({ id, impact, nodes }) => ({
            id,
            impact,
            targets: nodes.map((node) => node.target),
          })),
          incomplete: report.incomplete.map(({ id, nodes }) => ({
            id,
            targets: nodes.map((node) => node.target),
          })),
        };
        summary.records.push(record);
        await writeFile(
          resolve(destination, "summary.json"),
          JSON.stringify(summary, null, 2) + "\n",
        );
        console.log(
          `${engine} ${width}px ${state}: ${record.violations.length} violações, ${record.incomplete.length} verificações inconclusivas`,
        );
      }
      await scan("initial");
      const skip = page.getByRole("link", {
        name: "Pular para o conteúdo",
        exact: true,
      });
      const checks = {
        firstTabIsSkip,
        skipLinkPresent: (await skip.count()) === 1,
        noFalseCurrentSectionAtHero:
          (await page.locator('header [aria-current="location"]').count()) ===
          0,
      };
      if (await skip.count()) {
        await skip.focus();
        const box = await skip.boundingBox();
        checks.skipVisibleOnFocus = box.y >= 0 && box.y + box.height <= 900;
        await page.keyboard.press("Enter");
        checks.skipFocusesMain = await page
          .locator("main")
          .evaluate((element) => element === document.activeElement);
        await page.keyboard.press(tabKey);
        checks.skipBypassesNavigation = await page
          .getByRole("link", { name: "Solicitar consultoria personalizada" })
          .evaluate((element) => element === document.activeElement);
      }
      if (await skip.count()) {
        const sequence = [
          page.getByRole("link", { name: "Ver resultados", exact: true }),
          page.getByRole("button", { name: "Depoimento anterior" }),
          page.getByRole("button", { name: "Próximo depoimento" }),
          ...(await page.locator("#faq button").all()),
          page.getByRole("link", { name: "CHAMAR NO WHATSAPP", exact: true }),
          page
            .locator("footer")
            .getByRole("link", { name: "Instagram", exact: true }),
          page.getByRole("link", {
            name: "Fale com Thiago pelo WhatsApp",
            exact: true,
          }),
        ];
        const walk = [];
        for (const target of sequence) {
          await page.keyboard.press(tabKey);
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
              ),
          );
          walk.push(
            await target.evaluate((element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              // Native scrolling can round fractional CSS positions by <1px.
              return (
                element === document.activeElement &&
                style.outlineStyle !== "none" &&
                parseFloat(style.outlineWidth) >= 2 &&
                rect.top >= 79 &&
                rect.bottom <= innerHeight + 1 &&
                rect.left >= -1 &&
                rect.right <= innerWidth + 1
              );
            }),
          );
        }
        if (!walk.every(Boolean)) {
          summary.records.push({
            engine,
            width,
            state: "focus-walk-failure",
            failedSteps: walk
              .map((passed, index) => (passed ? null : index))
              .filter((index) => index !== null),
          });
        }
        checks.completeKeyboardOrderAndVisibleFocus = walk.every(Boolean);
      }
      if (width < 1280) {
        const trigger = page.getByRole("button", { name: "Abrir menu" });
        const box = await trigger.boundingBox();
        checks.menuTarget44px = box.width >= 44 && box.height >= 44;
        const controls = await trigger.getAttribute("aria-controls");
        checks.menuControlExistsWhenClosed =
          (await page.locator(`[id="${controls}"]`).count()) === 1;
        await trigger.focus();
        await page.keyboard.press("Enter");
        await scan("menu-open");
        await page.screenshot({
          path: resolve(destination, `${engine}-${width}-menu.png`),
        });
        await page.keyboard.press("Escape");
        checks.escapeRestoresFocus = await trigger.evaluate(
          (element) => element === document.activeElement,
        );
        await trigger.focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press(tabKey);
        const firstLink = page
          .getByRole("navigation", { name: "Navegação mobile" })
          .getByRole("link")
          .first();
        checks.tabEntersMenu = await firstLink.evaluate(
          (element) => element === document.activeElement,
        );
        await page.keyboard.press("Enter");
        checks.menuLinkFocusesSection = await page
          .locator("#about")
          .evaluate((element) => element === document.activeElement);
      }
      const question = page.locator("#faq button").first();
      await question.focus();
      await page.keyboard.press("Space");
      checks.faqSpaceOpens =
        (await question.getAttribute("aria-expanded")) === "true";
      await scan("faq-open");
      await page.keyboard.press("Enter");
      checks.faqEnterCloses =
        (await question.getAttribute("aria-expanded")) === "false";
      const next = page.getByRole("button", { name: "Próximo depoimento" });
      const before = await page
        .locator('#testimonials [aria-live="polite"]')
        .textContent();
      await next.focus();
      await page.keyboard.press("Enter");
      checks.carouselChangesAndKeepsFocus =
        before !==
          (await page
            .locator('#testimonials [aria-live="polite"]')
            .textContent()) &&
        (await next.evaluate((element) => element === document.activeElement));
      await scan("testimonial-next");
      summary.records.push({ engine, width, state: "keyboard-review", checks });
      await writeFile(
        resolve(destination, "summary.json"),
        JSON.stringify(summary, null, 2) + "\n",
      );
      await context.close();
    }
    await browser.close();
    browser = undefined;
  }
  if (label !== "before") {
    assert.deepEqual(summary.errors, []);
    for (const record of summary.records) {
      assert.equal(record.violations?.length ?? 0, 0, JSON.stringify(record));
      for (const [name, passed] of Object.entries(record.checks ?? {}))
        assert(passed, `${record.engine} ${record.width}px: ${name}`);
    }
  }
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}

import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { startStaticServer } from "./lib/static-server.mjs";

const screenshots = process.env.AUDIT_SCREENSHOTS === "1";
const screenshotsDir = resolve("test-results/technical-audit");
if (screenshots) await mkdir(screenshotsDir, { recursive: true });
const { server, root, url: baseURL } = await startStaticServer();
const browserName = process.argv[2] ?? "chromium";
const browserType = { chromium, webkit }[browserName];
assert(browserType, "Escolha chromium ou webkit");
const tabKey =
  browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
console.log(`Browser: ${browserName}; navegação por links: ${tabKey}`);
let browser;
try {
  browser = await browserType.launch({
    channel:
      browserName === "chromium"
        ? process.env.PLAYWRIGHT_CHANNEL || undefined
        : undefined,
    headless: true,
  });
  const errors = [];
  for (const width of [320, 360, 390, 430, 768, 1024, 1440, 1920]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const gtm = [];
    await page.route("https://www.googletagmanager.com/**", (r) => {
      gtm.push(r.request().url());
      return r.fulfill({ status: 200, body: "" });
    });
    await page.goto(`${baseURL}/`);
    await page.waitForTimeout(1200);
    assert.equal(await page.locator("a button, button a, a a").count(), 0);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Overflow horizontal em ${width}px`,
    );
    assert(
      await page.evaluate(
        () => document.querySelector("header").scrollWidth <= innerWidth,
      ),
    );
    const icon = await page
      .locator('link[rel="icon"]')
      .first()
      .getAttribute("href");
    const iconResponse = await page.request.get(new URL(icon, baseURL).href);
    assert.equal(iconResponse.status(), 200);
    assert.equal(iconResponse.headers()["content-type"], "image/svg+xml");
    const hero = page.locator("main > section").first();
    const heroPhoto = hero.getByRole("img", {
      name: "Thiago Ribeiro",
      exact: true,
    });
    assert.equal(await heroPhoto.getAttribute("fetchpriority"), "high");
    const srcset = await heroPhoto.getAttribute("srcset");
    assert(srcset, "A foto principal precisa oferecer variantes estáticas");
    for (const candidate of srcset.split(",")) {
      const imageURL = candidate.trim().split(/\s+/)[0];
      assert(
        (await page.request.get(new URL(imageURL, baseURL).href)).ok(),
        `Variante ausente: ${imageURL}`,
      );
    }
    assert.equal(
      await hero
        .getByRole("img", { name: "Thiago Ribeiro", exact: true })
        .count(),
      1,
    );
    const ctas = await hero.getByRole("link").evaluateAll((links) =>
      links.map((link) => {
        const rect = link.getBoundingClientRect();
        return {
          x: rect.x,
          y: rect.y,
          right: rect.right,
          width: rect.width,
          contentFits: link.scrollWidth <= link.clientWidth,
        };
      }),
    );
    assert.equal(ctas.length, 2);
    assert(
      ctas.every((cta) => cta.x >= 0 && cta.right <= width && cta.contentFits),
      `CTAs cortados em ${width}px`,
    );
    assert(Math.abs(ctas[0].y - ctas[1].y) < 1, "CTAs devem ficar lado a lado");
    assert(ctas[0].right <= ctas[1].x, "CTAs não devem se sobrepor");
    assert(
      await hero
        .locator("h1")
        .evaluate((title) => title.scrollWidth <= title.clientWidth),
      `Título cortado em ${width}px`,
    );
    if (screenshots)
      await page.screenshot({
        path: `${screenshotsDir}/hero-${browserName}-${width}.png`,
      });
    const og = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    assert.equal(og, "https://nutrithiagoribeiro.com/og-image.jpg");
    assert.equal(
      await page.locator('meta[name="twitter:image"]').getAttribute("content"),
      og,
    );
    assert.equal(
      await page
        .locator('meta[property="og:image:width"]')
        .getAttribute("content"),
      "1200",
    );
    assert.equal(
      await page
        .locator('meta[property="og:image:height"]')
        .getAttribute("content"),
      "630",
    );
    assert.equal(
      await page
        .locator('meta[property="og:image:type"]')
        .getAttribute("content"),
      "image/jpeg",
    );
    const imageURL = baseURL + new URL(og).pathname;
    const imageResponse = await page.request.get(imageURL);
    assert.equal(imageResponse.status(), 200);
    assert.equal(imageResponse.headers()["content-type"], "image/jpeg");
    assert(
      (await imageResponse.body()).length < 250 * 1024,
      "Card OG acima do orçamento de 250 KiB",
    );
    const dimensions = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    }, imageURL);
    assert.deepEqual(dimensions, { width: 1200, height: 630 });
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    assert.equal(schemas.length, 3);
    const entities = schemas.map((schema) => JSON.parse(schema));
    assert.deepEqual(entities.map((entity) => entity["@type"]).sort(), [
      "Person",
      "Service",
      "WebSite",
    ]);
    assert.equal(new Set(entities.map((entity) => entity["@id"])).size, 3);
    assert(!schemas.join("").includes("SEU_INSTAGRAM"));
    assert(
      await page
        .locator("#results img")
        .evaluateAll((images) =>
          images.every(
            (image) => getComputedStyle(image).objectFit === "contain",
          ),
        ),
    );
    const question = page.locator("#faq button").first();
    await question.click();
    assert.equal(await question.getAttribute("aria-expanded"), "true");
    const panel = page.locator(
      `[id="${await question.getAttribute("aria-controls")}"]`,
    );
    assert(await panel.isVisible());
    await question.click();
    assert(!(await panel.isVisible()));
    const content = await page.locator("#testimonials").textContent();
    await page.getByRole("button", { name: "Próximo depoimento" }).click();
    assert.notEqual(await page.locator("#testimonials").textContent(), content);
    await page.getByRole("button", { name: "Depoimento anterior" }).click();
    assert.equal(await page.locator("#testimonials").textContent(), content);
    if (width < 1280) {
      const trigger = page.getByRole("button", { name: "Abrir menu" });
      await trigger.click();
      assert(
        await page
          .getByRole("navigation", { name: "Navegação mobile" })
          .isVisible(),
      );
      await page.keyboard.press("Escape");
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
      assert(await trigger.evaluate((e) => document.activeElement === e));
      await trigger.click();
      await page.keyboard.press(tabKey);
      assert(
        await page
          .getByRole("navigation", { name: "Navegação mobile" })
          .getByRole("link")
          .first()
          .evaluate((e) => e === document.activeElement),
      );
      await page.keyboard.press("Escape");
    }
    // Prevent external navigation during the check, while preserving the click handler.
    await page.evaluate(() =>
      document.addEventListener("click", (e) => {
        if (e.target.closest('a[target="_blank"]')) e.preventDefault();
      }),
    );
    await page
      .getByRole("link", { name: "Solicitar consultoria personalizada" })
      .click();
    await page.getByRole("link", { name: "CHAMAR NO WHATSAPP" }).click();
    const events = await page.evaluate(() =>
      window.dataLayer.filter((x) => x.event === "click_consultoria"),
    );
    assert(events.some((e) => e.source === "hero"));
    assert(events.some((e) => e.source === "contact"));
    assert.equal(events.length, 2);
    await page
      .getByRole("link", { name: "Ver resultados", exact: true })
      .click();
    assert.equal(
      await page.evaluate(
        () =>
          window.dataLayer.filter((x) => x.event === "click_resultados").length,
      ),
      1,
    );
    await page
      .getByRole("link", { name: "Fale com Thiago pelo WhatsApp", exact: true })
      .click();
    assert.equal(
      await page.evaluate(
        () =>
          window.dataLayer.filter(
            (x) => x.event === "click_consultoria_floating_button",
          ).length,
      ),
      1,
    );
    const menuSource = width < 1280 ? "mobile_menu" : "desktop_menu";
    if (width < 1280) {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await page
        .getByRole("navigation", { name: "Navegação mobile" })
        .getByRole("link", { name: "Consultoria", exact: true })
        .click();
      assert.equal(
        await page
          .getByRole("button", { name: "Abrir menu" })
          .getAttribute("aria-expanded"),
        "false",
      );
    } else {
      await page
        .locator("header")
        .getByRole("link", { name: "Consultoria", exact: true })
        .click();
    }
    assert.equal(
      await page.evaluate(
        (source) =>
          window.dataLayer.filter(
            (event) =>
              event.event === "click_consultoria" && event.source === source,
          ).length,
        menuSource,
      ),
      1,
    );
    if (width === 1024) {
      const trigger = page.getByRole("button", { name: "Abrir menu" });
      await trigger.click();
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForFunction(
        () =>
          document
            .querySelector('[aria-controls="mobile-navigation"]')
            .getAttribute("aria-expanded") === "false",
      );
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await trigger.getAttribute("aria-expanded"), "false");
    }
    assert(gtm.some((url) => url.includes("GTM-T2DXNKR3")));
    await context.close();
    console.log(
      `PASS ${width}px: hydration, layout, FAQ, menu, carousel, CTA events, GTM initialization, OG, JSON-LD`,
    );
  }
  const reduced = await browser.newContext({ reducedMotion: "reduce" });
  const page = await reduced.newPage();
  await page.route("https://www.googletagmanager.com/**", (r) =>
    r.fulfill({ status: 200, body: "" }),
  );
  await page.goto(`${baseURL}/`);
  await page.waitForTimeout(500);
  assert.equal(
    await page.locator("html").evaluate((e) => e.classList.contains("lenis")),
    false,
  );
  assert.equal(
    await page
      .locator(".fade-in")
      .first()
      .evaluate((e) => getComputedStyle(e).opacity),
    "1",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForTimeout(200);
  assert(
    await page.locator("html").evaluate((e) => e.classList.contains("lenis")),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(200);
  assert.equal(
    await page.locator("html").evaluate((e) => e.classList.contains("lenis")),
    false,
  );
  await reduced.close();

  const noJavaScript = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 900 },
  });
  const staticPage = await noJavaScript.newPage();
  await staticPage.route("https://www.googletagmanager.com/**", (route) =>
    route.fulfill({ status: 200, body: "" }),
  );
  await staticPage.goto(`${baseURL}/`);
  assert.equal(
    await staticPage
      .locator("h1")
      .evaluate((title) => getComputedStyle(title.parentElement).opacity),
    "1",
  );
  assert.equal(
    await staticPage
      .getByRole("link", { name: "Solicitar consultoria personalizada" })
      .evaluate((cta) => getComputedStyle(cta.closest(".fade-in")).opacity),
    "1",
  );
  assert.equal(
    await staticPage
      .locator("main > section")
      .first()
      .locator("p")
      .first()
      .evaluate(
        (description) => getComputedStyle(description.parentElement).opacity,
      ),
    "1",
  );
  assert.equal(
    await staticPage.locator('img[alt="Thiago Ribeiro"]').count(),
    1,
  );
  await noJavaScript.close();
  console.log("PASS critical Hero content without JavaScript");

  const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
  assert(
    !sitemap.includes("<lastmod>"),
    "Não publicar a data do build como data do conteúdo",
  );
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 1);
  assert(!sitemap.includes("#"));
  const robots = await readFile(resolve(root, "robots.txt"), "utf8");
  assert(
    robots.includes("Sitemap: https://nutrithiagoribeiro.com/sitemap.xml"),
  );
  console.log("PASS static sitemap and robots");
  const variants = JSON.parse(
    await readFile(resolve("src/lib/image-variants.json"), "utf8"),
  );
  for (const [name, widths] of Object.entries(variants)) {
    const original = await sharp(
      await readFile(resolve(root, `image/${name}.webp`)),
    ).metadata();
    for (const width of widths) {
      const image = await sharp(
        await readFile(resolve(root, `image/responsive/${name}-${width}.webp`)),
      ).metadata();
      assert.equal(image.format, "webp");
      assert.equal(image.width, width);
      assert(image.width <= original.width);
      assert(
        Math.abs(
          image.height - (image.width * original.height) / original.width,
        ) <= 1,
        "A proporção da fotografia precisa ser preservada",
      );
    }
  }
  console.log(
    "PASS exported responsive variants: dimensions, format, aspect ratio and original limits",
  );
  assert.deepEqual(errors, []);
  console.log("PASS reduced motion live changes; zero browser errors");
} finally {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
}

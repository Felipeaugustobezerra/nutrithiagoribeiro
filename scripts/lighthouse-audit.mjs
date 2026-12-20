import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve, dirname } from "node:path";
import { startStaticServer } from "./lib/static-server.mjs";

const [major, minor] = process.versions.node.split(".").map(Number);
assert(
  major > 22 || (major === 22 && minor >= 19),
  "Lighthouse 13 exige Node >=22.19. Use: npx --yes --package=node@22 -- node scripts/lighthouse-audit.mjs before",
);
const label = process.argv[2] ?? "current";
assert(
  /^[a-z0-9-]+$/.test(label),
  "Use um rótulo simples, como before ou after",
);
const runs = Number(process.env.LIGHTHOUSE_RUNS ?? 3);
assert(
  Number.isInteger(runs) && runs >= 1 && runs <= 5,
  "LIGHTHOUSE_RUNS deve estar entre 1 e 5",
);
const blocked = [
  "*googletagmanager.com/*",
  "*google-analytics.com/*",
  "*analytics.google.com/*",
  "*doubleclick.net/*",
  "*googleadservices.com/*",
  "*googlesyndication.com/*",
];
const destination = resolve("test-results/lighthouse", label);
await mkdir(destination, { recursive: true });
const require = createRequire(import.meta.url);
const cli = resolve(
  dirname(require.resolve("lighthouse/package.json")),
  "cli/index.js",
);
const { server, url } = await startStaticServer();
const summary = {
  label,
  expectedRunsPerProfile: runs,
  node: process.version,
  blockedUrlPatterns: blocked,
  server: "Local static export; no compression or cache headers",
  runs: [],
};

try {
  for (const profile of ["mobile", "desktop"]) {
    for (let run = 1; run <= runs; run++) {
      const output = resolve(destination, `${profile}-${run}`);
      console.log(`Lighthouse ${label}: ${profile}, execução ${run}/${runs}`);
      const args = [
        cli,
        url,
        "--quiet",
        "--no-enable-error-reporting",
        "--chrome-flags=--headless=new --disable-background-networking --disable-component-update",
        "--throttling-method=simulate",
        "--only-categories=performance,accessibility,best-practices,seo",
        "--output=json",
        "--output=html",
        `--output-path=${output}`,
        "--blocked-url-patterns",
        ...blocked,
      ];
      if (profile === "desktop") args.push("--preset=desktop");
      await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, args, { timeout: 180000 });
        let errors = "";
        child.stderr.on("data", (data) => {
          errors += data;
        });
        child.on("error", reject);
        child.on("exit", (code) =>
          code === 0
            ? resolve()
            : reject(
                new Error(errors || `Lighthouse terminou com código ${code}`),
              ),
        );
      });
      const report = JSON.parse(
        await readFile(`${output}.report.json`, "utf8"),
      );
      assert(!report.runtimeError, JSON.stringify(report.runtimeError));
      assert.deepEqual(report.configSettings.blockedUrlPatterns, blocked);
      const requests = report.audits["network-requests"].details.items;
      const external = requests.filter(
        (request) =>
          /^https?:/.test(request.url) &&
          new URL(request.url).origin !== url &&
          request.statusCode > 0,
      );
      assert.equal(
        external.length,
        0,
        "A auditoria não pode transmitir requisições externas da página",
      );
      const scores = Object.fromEntries(
        Object.entries(report.categories).map(([id, category]) => [
          id,
          Math.round(category.score * 100),
        ]),
      );
      const metrics = Object.fromEntries(
        [
          "first-contentful-paint",
          "largest-contentful-paint",
          "total-blocking-time",
          "cumulative-layout-shift",
          "speed-index",
        ].map((id) => [id, report.audits[id].numericValue]),
      );
      const record = {
        profile,
        run,
        lighthouse: report.lighthouseVersion,
        fetchedAt: report.fetchTime,
        userAgent: report.environment.hostUserAgent,
        scores,
        metrics,
        externalSuccessfulRequests: external.length,
        blockedRequests: requests
          .filter((request) => request.statusCode <= 0)
          .map((request) => request.url),
        warnings: report.runWarnings,
      };
      summary.runs.push(record);
      await writeFile(
        resolve(destination, "summary.json"),
        JSON.stringify(summary, null, 2) + "\n",
      );
      console.log(JSON.stringify({ profile, run, scores, metrics }));
    }
  }
} finally {
  await new Promise((resolve) => server.close(resolve));
}

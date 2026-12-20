import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return (
    (sorted[Math.floor((sorted.length - 1) / 2)] +
      sorted[Math.floor(sorted.length / 2)]) /
    2
  );
}

const output = {
  method: {
    defaultRunsPerProfile: 3,
    profiles: ["mobile", "desktop"],
    throttling: "Lighthouse simulated defaults",
    analytics:
      "Blocked GTM/GA/ads patterns; zero successful external page requests",
    server:
      "Same local uncompressed static HTTP server before and after; no cache headers",
  },
  stages: {},
};
for (const stage of ["before", "intermediate", "after"]) {
  const directory = resolve("test-results/lighthouse", stage);
  let summary;
  try {
    summary = JSON.parse(
      await readFile(resolve(directory, "summary.json"), "utf8"),
    );
  } catch (error) {
    if (stage === "intermediate" && error.code === "ENOENT") continue;
    throw error;
  }
  const runs = [];
  for (const row of summary.runs) {
    const report = JSON.parse(
      await readFile(
        resolve(directory, `${row.profile}-${row.run}.report.json`),
        "utf8",
      ),
    );
    const requests = report.audits["network-requests"].details.items;
    runs.push({
      ...row,
      blockedRequests: requests
        .filter((request) => request.statusCode <= 0)
        .map((request) => request.url),
      successfulImageBytes: requests
        .filter(
          (request) =>
            request.resourceType === "Image" && request.statusCode === 200,
        )
        .reduce((sum, request) => sum + request.resourceSize, 0),
      imageSavingsBytes:
        report.audits["image-delivery-insight"].details.debugData.wastedBytes,
      fcpObservedMs:
        report.audits.metrics.details.items[0].observedFirstContentfulPaint,
    });
  }
  const medians = {};
  for (const profile of output.method.profiles) {
    const rows = runs.filter((row) => row.profile === profile);
    assert.equal(
      rows.length,
      summary.expectedRunsPerProfile ?? 3,
      `Etapa incompleta: ${stage}/${profile}`,
    );
    medians[profile] = {
      scores: Object.fromEntries(
        Object.keys(rows[0].scores).map((key) => [
          key,
          median(rows.map((row) => row.scores[key])),
        ]),
      ),
      metrics: Object.fromEntries(
        Object.keys(rows[0].metrics).map((key) => [
          key,
          median(rows.map((row) => row.metrics[key])),
        ]),
      ),
      successfulImageBytes: median(rows.map((row) => row.successfulImageBytes)),
    };
  }
  output.stages[stage] = {
    node: summary.node,
    lighthouse: runs[0].lighthouse,
    userAgent: runs[0].userAgent,
    runs,
    medians,
  };
}
await writeFile(
  resolve("docs/lighthouse-results.json"),
  JSON.stringify(output, null, 2) + "\n",
);
console.log(
  "Snapshot atualizado em docs/lighthouse-results.json; todas as execuções preservadas.",
);

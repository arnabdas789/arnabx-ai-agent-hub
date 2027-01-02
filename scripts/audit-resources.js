"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const resourceDir = path.join(root, "resources");
const reportDir = path.join(root, "reports");
const files = fs.readdirSync(resourceDir)
  .filter(f => f.endsWith(".json")).sort();

const timeout = 15000;

// Read the existing GitHub CLI token without printing or storing it.
let githubToken = "";
try {
  githubToken = execFileSync("gh", ["auth", "token"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"]
  }).trim();
} catch {
  console.warn("WARNING: GitHub CLI authentication unavailable.");
}


async function request(url, method = "GET") {
  try {
    const response = await fetch(url, {
      method,
      redirect: "follow",
      signal: AbortSignal.timeout(timeout),
      headers: { "User-Agent": "ArnabX-Resource-Health-Monitor" }
    });
    return {
      status: response.status,
      finalUrl: response.url,
      ok: response.ok
    };
  } catch (error) {
    return { status: 0, ok: false, error: error.message };
  }
}


async function inspect(item, file) {
  const flags = [];
  const match = item.url.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/#?]+)\/?$/
  );

  if (!match) {
    flags.push("NOT_A_GITHUB_ROOT_URL");
    return { name: item.name, file, url: item.url, flags };
  }

  const [, owner, repo] = match;
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}`;

  const [web, api] = await Promise.all([
    request(item.url, "HEAD"),
    (async () => {
      try {
        const response = await fetch(apiUrl, {
          headers: {
            "User-Agent": "ArnabX-Resource-Health-Monitor",
            "Accept": "application/vnd.github+json",
            ...(githubToken
              ? { "Authorization": `Bearer ${githubToken}` }
              : {})
          },
          signal: AbortSignal.timeout(timeout)
        });
        return {
          status: response.status,
          ok: response.ok,
          data: response.ok ? await response.json() : null
        };
      } catch (error) {
        return {
          status: 0,
          ok: false,
          data: null,
          error: error.message
        };
      }
    })()
  ]);

  const metadata = api.data;

  if (!web.ok) flags.push("WEB_URL_UNAVAILABLE_OR_BLOCKED");
  if (!api.ok) flags.push("GITHUB_API_UNAVAILABLE");
  const description = (item.description || "").toLowerCase();
  const documentedArchive =
    description.includes("archived") &&
    description.includes("historical reference");

  if (metadata?.archived && !documentedArchive) {
    flags.push("REPOSITORY_ARCHIVED");
  }

  if (metadata && metadata.full_name.toLowerCase() !==
      `${owner}/${repo}`.toLowerCase()) {
    flags.push("CANONICAL_NAME_MISMATCH");
  }

  return {
    name: item.name,
    file,
    category: item.category,
    url: item.url,
    webStatus: web.status,
    finalUrl: web.finalUrl || null,
    apiStatus: api.status,
    canonicalName: metadata?.full_name || null,
    archived: metadata?.archived ?? null,
    pushedAt: metadata?.pushed_at || null,
    catalogDescription: item.description,
    descriptionLength: (item.description || "").trim().length,
    upstreamDescription: metadata?.description || null,
    flags
  };
}

function createReport(results, generatedAt = new Date().toISOString()) {
  const flagged = results.filter(item => item.flags.length);
  return {
    generatedAt,
    total: results.length,
    flagged: flagged.length,
    results
  };
}

async function main() {
  const entries = [];

  for (const file of files) {
    const items = JSON.parse(
      fs.readFileSync(path.join(resourceDir, file), "utf8")
    );
    for (const item of items) entries.push({ item, file });
  }

  const results = [];
  for (let i = 0; i < entries.length; i += 4) {
    const batch = entries.slice(i, i + 4);
    results.push(...await Promise.all(
      batch.map(x => inspect(x.item, x.file))
    ));
  }

  const flagged = results.filter(x => x.flags.length);
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const jsonPath = path.join(reportDir, `resource-audit-${timestamp}.json`);
  const mdPath = path.join(reportDir, `resource-audit-${timestamp}.md`);

  fs.mkdirSync(reportDir, { recursive: true });
  const report = createReport(results);
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2) + "\n");

  const lines = [
    "# ArnabX Resource Health Audit",
    "",
    `Generated: ${new Date().toISOString()}`,
    `Total resources: ${results.length}`,
    `Flagged resources: ${flagged.length}`,
    "",
    "| Resource | HTTP | API | Archived | Last Push | Flags |",
    "|---|---:|---:|---|---|---|"
  ];

  for (const r of results) {
    lines.push(
      `| ${r.name} | ${r.webStatus ?? "N/A"} | ${r.apiStatus ?? "N/A"} | ${r.archived ?? "Unknown"} | ${r.pushedAt || "Unknown"} | ${r.flags.join(", ") || "None"} |`
    );
  }

  lines.push("", "## Description review", "");
  for (const r of results) {
    lines.push(`### ${r.name}`);
    lines.push(`- Catalog: ${r.catalogDescription || "Missing"}`);
    lines.push(`- Upstream: ${r.upstreamDescription || "Unavailable"}`);
    lines.push("");
  }

  fs.writeFileSync(mdPath, lines.join("\n") + "\n");

  console.log(`Resources audited: ${results.length}`);
  console.log(`Flagged for review: ${flagged.length}`);
  console.log(`JSON report: ${jsonPath}`);
  console.log(`Markdown report: ${mdPath}`);
  console.log("Catalog files were not modified.");
}

if (require.main === module) {
  main().catch(error => {
    console.error("Audit failed:", error.message);
    process.exit(1);
  });
}

module.exports = { inspect, createReport, files, resourceDir };

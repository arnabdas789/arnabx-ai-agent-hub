"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  inspect,
  createReport,
  files,
  resourceDir
} = require("../scripts/audit-resources");

const originalFetch = global.fetch;

function mockFetch(apiStatus = 200, metadata = {}) {
  global.fetch = async (url) => {
    if (String(url).includes("api.github.com")) {
      return {
        status: apiStatus,
        ok: apiStatus >= 200 && apiStatus < 300,
        async json() { return metadata; }
      };
    }

    return {
      status: 200,
      ok: true,
      url: String(url)
    };
  };
}

test("all 24 catalog resources are valid and uniquely named", () => {
  const entries = files.flatMap(file =>
    JSON.parse(fs.readFileSync(path.join(resourceDir, file), "utf8"))
  );

  assert.equal(entries.length, 24);

  const names = entries.map(item => item.name);
  assert.equal(new Set(names).size, names.length);

  for (const item of entries) {
    assert.ok(item.name);
    assert.ok(item.description);
    assert.match(item.url, /^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/);
  }
});

test("invalid repository URL is flagged without a network request", async () => {
  const result = await inspect({
    name: "Invalid",
    url: "https://example.com/project"
  }, "test.json");

  assert.ok(result.flags.includes("NOT_A_GITHUB_ROOT_URL"));
});

test("unexpected archived repository is flagged", async () => {
  mockFetch(200, {
    full_name: "example/project",
    archived: true,
    pushed_at: "2026-11-20T00:00:00Z",
    description: "Archived project"
  });

  try {
    const result = await inspect({
      name: "Example Project",
      url: "https://github.com/example/project",
      description: "Active project"
    }, "agent-frameworks.json");

    assert.ok(result.flags.includes("REPOSITORY_ARCHIVED"));
  } finally {
    global.fetch = originalFetch;
  }
});

test("documented historical archive is not flagged", async () => {
  mockFetch(200, {
    full_name: "microsoft/autogen",
    archived: true,
    pushed_at: "2026-11-20T00:00:00Z",
    description: "Archived project"
  });

  try {
    const result = await inspect({
      name: "Microsoft AutoGen",
      url: "https://github.com/microsoft/autogen",
      description: "Archived Microsoft framework; historical reference only."
    }, "agent-frameworks.json");

    assert.ok(!result.flags.includes("REPOSITORY_ARCHIVED"));
    assert.equal(result.archived, true);
  } finally {
    global.fetch = originalFetch;
  }
});

test("canonical repository name mismatch is flagged", async () => {
  mockFetch(200, {
    full_name: "vibrantlabsai/ragas",
    archived: false,
    description: "Evaluation framework"
  });

  try {
    const result = await inspect({
      name: "Ragas",
      url: "https://github.com/old-owner/ragas",
      description: "Evaluation"
    }, "evaluation-observability.json");

    assert.ok(result.flags.includes("CANONICAL_NAME_MISMATCH"));
  } finally {
    global.fetch = originalFetch;
  }
});

test("API 403 is flagged as unavailable, not archived", async () => {
  mockFetch(403);

  try {
    const result = await inspect({
      name: "Test",
      url: "https://github.com/example/test",
      description: "Test repository"
    }, "test.json");

    assert.ok(result.flags.includes("GITHUB_API_UNAVAILABLE"));
    assert.equal(result.archived, null);
  } finally {
    global.fetch = originalFetch;
  }
});

test("healthy repository produces no review flags", async () => {
  mockFetch(200, {
    full_name: "example/project",
    archived: false,
    description: "Healthy repository",
    pushed_at: "2026-12-30T00:00:00Z"
  });

  try {
    const result = await inspect({
      name: "Project",
      url: "https://github.com/example/project",
      description: "Project description"
    }, "test.json");

    assert.deepEqual(result.flags, []);
    assert.equal(result.apiStatus, 200);
  } finally {
    global.fetch = originalFetch;
  }
});

test("report totals and flagged count remain consistent", () => {
  const results = [
    { name: "A", flags: [] },
    { name: "B", flags: ["REPOSITORY_ARCHIVED"] },
    { name: "C", flags: [] }
  ];

  const report = createReport(results, "2027-01-01T00:00:00.000Z");

  assert.equal(report.total, 3);
  assert.equal(report.flagged, 1);
  assert.equal(report.results.length, report.total);
  assert.equal(report.generatedAt, "2027-01-01T00:00:00.000Z");
});

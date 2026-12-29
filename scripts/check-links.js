const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "../resources");
const report = [];
const files = fs.readdirSync(dir).filter(f => f.endsWith(".json"));

async function check(url) {
  try {
    const response = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(12000),
      redirect: "follow"
    });

    if (response.ok) return `OK ${response.status}`;

    return `CHECK ${response.status}`;
  } catch (error) {
    return `UNKNOWN ${error.name}`;
  }
}

async function main() {
  for (const file of files) {
    const items = JSON.parse(
      fs.readFileSync(path.join(dir, file), "utf8")
    );

    for (const item of items) {
      const status = await check(item.url);
      const line = `${item.name} | ${status} | ${item.url}`;
      console.log(line);
      report.push(line);
    }
  }

  fs.writeFileSync(
    "link-report.txt",
    report.join("\n") + "\n"
  );

  console.log("\nLink report generated: link-report.txt");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});

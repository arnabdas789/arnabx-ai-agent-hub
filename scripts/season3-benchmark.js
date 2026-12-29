const fs = require("fs");
const crypto = require("crypto");

const TOTAL_ROUNDS = 120;
const log = "benchmark-logs/season3-report.csv";

fs.writeFileSync(
  log,
  "round,timestamp,sha256_ms,json_ms,status\n"
);

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log("======================================");
  console.log(" ARNABX SEASON 3 LONG RUN BENCHMARK");
  console.log("======================================");

  for (let i = 1; i <= TOTAL_ROUNDS; i++) {
    const start1 = Date.now();

    crypto.createHash("sha256")
      .update("ARNABX-SEASON-3-" + i)
      .digest("hex");

    const shaTime = Date.now() - start1;

    const start2 = Date.now();

    const data = JSON.stringify({
      project: "ArnabX",
      season: 3,
      round: i,
      timestamp: new Date().toISOString()
    });

    JSON.parse(data);

    const jsonTime = Date.now() - start2;

    fs.appendFileSync(
      log,
      `${i},${new Date().toISOString()},${shaTime},${jsonTime},OK\n`
    );

    console.log(
      `ROUND ${i}/${TOTAL_ROUNDS} | SHA256 ${shaTime}ms | JSON ${jsonTime}ms | OK`
    );

    await sleep(5000);
  }

  console.log("\nSEASON 3 BENCHMARK COMPLETED!");
  console.log("Report: " + log);
}

main().catch(console.error);

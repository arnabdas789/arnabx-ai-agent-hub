const fs = require("fs");

const resources = [
  {
    name: "LangGraph",
    url: "https://github.com/langchain-ai/langgraph"
  },
  {
    name: "CrewAI",
    url: "https://github.com/crewAIInc/crewAI"
  },
  {
    name: "Microsoft AutoGen",
    url: "https://github.com/microsoft/autogen"
  }
];

const delay = 45000;
const logFile = "monitor-logs/health-report.csv";

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function check(resource) {
  const start = Date.now();

  try {
    const response = await fetch(resource.url, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(10000)
    });

    return {
      name: resource.name,
      status: response.status,
      result: response.ok ? "UP" : "CHECK",
      ms: Date.now() - start
    };
  } catch (error) {
    return {
      name: resource.name,
      status: 0,
      result: "UNKNOWN",
      ms: Date.now() - start
    };
  }
}

async function main() {
  if (!fs.existsSync(logFile)) {
    fs.writeFileSync(
      logFile,
      "timestamp,round,resource,status,result,response_ms\n"
    );
  }

  let round = 0;

  console.log("==================================");
  console.log(" ARNABX SEASON 2");
  console.log(" CONTINUOUS LIVE HEALTH MONITOR");
  console.log("==================================");

  while (true) {
    round++;

    console.log(`\nROUND ${round} | ${new Date().toISOString()}`);

    for (const resource of resources) {
      const result = await check(resource);
      const timestamp = new Date().toISOString();

      console.log(
        `${result.name} | ${result.result} | HTTP ${result.status} | ${result.ms}ms`
      );

      const safeName = result.name.replaceAll(",", " ");

      fs.appendFileSync(
        logFile,
        `${timestamp},${round},${safeName},${result.status},${result.result},${result.ms}\n`
      );
    }

    console.log("ROUND COMPLETED");
    await sleep(delay);
  }
}

main().catch(error => {
  console.error("Monitor error:", error);
  process.exit(1);
});

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 3030);
const HOST = "127.0.0.1";
const PUBLIC = path.join(__dirname, "public");

const stages = [
  "Personal AI Assistant",
  "Multi-Agent System",
  "GitHub Automation",
  "Security & Research Agents",
  "Live Web Control Dashboard",
  "User Accounts & Database",
  "AI API Integration",
  "Deployment & Monetization"
];

const agents = [
  { id: "assistant", name: "Personal Assistant", status: "planned" },
  { id: "research", name: "Research Agent", status: "planned" },
  { id: "github", name: "GitHub Agent", status: "planned" },
  { id: "security", name: "Security Agent", status: "planned" }
];

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data, null, 2));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${HOST}:${PORT}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    return send(res, 200, {
      name: "ARNABX AI OS",
      version: "0.1.0",
      status: "online",
      mode: "foundation",
      aiProviderConfigured: false,
      stages: stages.length,
      timestamp: new Date().toISOString()
    });
  }

  if (req.method === "GET" && url.pathname === "/api/stages") {
    return send(res, 200, {
      stages: stages.map((name, index) => ({
        number: index + 1,
        name,
        status: "planned"
      }))
    });
  }

  if (req.method === "GET" && url.pathname === "/api/agents") {
    return send(res, 200, { agents });
  }

  if (req.method === "POST" && url.pathname === "/api/tasks") {
    let body = "";

    req.on("data", chunk => {
      body += chunk;
      if (body.length > 10000) {
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        const data = JSON.parse(body || "{}");
        if (typeof data.prompt !== "string" ||
            !data.prompt.trim() ||
            data.prompt.length > 1000) {
          return send(res, 400, {
            error: "prompt must contain 1 to 1000 characters"
          });
        }

        return send(res, 501, {
          error: "AI provider is not configured yet",
          received: true,
          nextStep: "Configure an AI provider in a later phase"
        });
      } catch {
        return send(res, 400, { error: "Invalid JSON" });
      }
    });
    return;
  }

  if (req.method === "GET" &&
      (url.pathname === "/" || url.pathname === "/index.html")) {
    const file = path.join(PUBLIC, "index.html");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return fs.createReadStream(file).pipe(res);
  }

  return send(res, 404, { error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`ARNABX AI OS running at http://${HOST}:${PORT}`);
  console.log("Foundation mode: AI provider not configured.");
});

const fs = require("fs");
const path = require("path");

const directory = path.join(__dirname, "../resources");
let total = 0;
let errors = 0;

for (const file of fs.readdirSync(directory).filter(f => f.endsWith(".json"))) {
  try {
    const items = JSON.parse(fs.readFileSync(path.join(directory, file), "utf8"));

    if (!Array.isArray(items)) throw new Error("Expected an array");

    const names = new Set();

    for (const item of items) {
      if (!item.name || !item.url || !item.category || !item.description) {
        throw new Error("Missing required fields");
      }

      if (!/^https?:\/\//.test(item.url)) {
        throw new Error(`Invalid URL: ${item.url}`);
      }

      if (names.has(item.name.toLowerCase())) {
        throw new Error(`Duplicate resource: ${item.name}`);
      }

      names.add(item.name.toLowerCase());
      total++;
    }

    console.log(`PASS ${file}: ${items.length} resources`);
  } catch (error) {
    errors++;
    console.error(`FAIL ${file}: ${error.message}`);
  }
}

console.log(`\nTotal resources: ${total}`);
if (errors) process.exit(1);
console.log("All validations passed!");

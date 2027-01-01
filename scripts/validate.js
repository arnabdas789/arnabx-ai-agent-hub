"use strict";

const fs = require("fs");
const path = require("path");

const directory = path.join(__dirname, "../resources");
const files = fs.readdirSync(directory)
  .filter(file => file.endsWith(".json"))
  .sort();

const globalNames = new Map();
let total = 0;
let errors = 0;

for (const file of files) {
  const filePath = path.join(directory, file);

  try {
    const items = JSON.parse(fs.readFileSync(filePath, "utf8"));

    if (!Array.isArray(items)) {
      throw new Error("Expected a JSON array");
    }

    let fileErrors = 0;

    items.forEach((item, index) => {
      const location = `${file}[${index}]`;

      if (!item || typeof item !== "object" || Array.isArray(item)) {
        console.error(`FAIL ${location}: Expected an object`);
        fileErrors++;
        return;
      }

      for (const field of ["name", "url", "category", "description"]) {
        if (typeof item[field] !== "string" || !item[field].trim()) {
          console.error(`FAIL ${location}: Invalid or missing ${field}`);
          fileErrors++;
        }
      }

      if (typeof item.url === "string") {
        try {
          const parsed = new URL(item.url);
          if (parsed.protocol !== "https:") {
            throw new Error("HTTPS required");
          }
        } catch (error) {
          console.error(`FAIL ${location}: Invalid URL (${error.message})`);
          fileErrors++;
        }
      }

      if (typeof item.name === "string" && item.name.trim()) {
        const key = item.name.trim().toLowerCase();

        if (globalNames.has(key)) {
          console.error(
            `FAIL ${location}: Duplicate name "${item.name}" also in ${globalNames.get(key)}`
          );
          fileErrors++;
        } else {
          globalNames.set(key, location);
        }
      }
    });

    if (fileErrors === 0) {
      console.log(`PASS ${file}: ${items.length} resources`);
    }

    total += items.length;
    errors += fileErrors;
  } catch (error) {
    errors++;
    console.error(`FAIL ${file}: ${error.message}`);
  }
}

console.log(`\nCatalog files: ${files.length}`);
console.log(`Total resources: ${total}`);
console.log(`Validation errors: ${errors}`);

if (errors > 0) {
  console.error("Validation failed.");
  process.exit(1);
}

console.log("All validations passed!");

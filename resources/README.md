# ArnabX Resource Catalogs

This directory contains curated JSON catalogs for AI agent development.

## Catalogs

| File | Entries | Purpose |
|---|---:|---|
| agent-frameworks.json | 9 | Agent frameworks and SDKs |
| mcp-ecosystem.json | 5 | MCP protocol, servers and SDKs |
| agent-tooling.json | 5 | Browser and LLM tooling |
| evaluation-observability.json | 5 | Evaluation and observability |

Total: 24 entries.

## Entry Schema

Each resource must contain four non-empty string fields:

- `name`: Project name.
- `url`: Official HTTPS project URL.
- `category`: Catalog category.
- `description`: Short factual description.

## Quality Rules

1. Prefer official project repositories.
2. Use valid HTTPS URLs.
3. Avoid duplicate names across catalogs.
4. Keep descriptions concise and factual.
5. Validate changes using `npm run validate`.

# ArnabX AI Agent Hub

[![Validation](https://github.com/arnabdas789/arnabx-ai-agent-hub/actions/workflows/validate.yml/badge.svg)](https://github.com/arnabdas789/arnabx-ai-agent-hub/actions)
[![License](https://img.shields.io/github/license/arnabdas789/arnabx-ai-agent-hub)](LICENSE)
[![Stars](https://img.shields.io/github/stars/arnabdas789/arnabx-ai-agent-hub?style=social)](https://github.com/arnabdas789/arnabx-ai-agent-hub/stargazers)

A curated directory of AI agent frameworks, MCP infrastructure, developer tooling, and evaluation platforms.

Maintained by [Arnab Das](https://github.com/arnabdas789).

## Catalogs

| Catalog | Resources |
|---|---:|
| [Agent Frameworks](resources/agent-frameworks.json) | 9 |
| [MCP Ecosystem](resources/mcp-ecosystem.json) | 5 |
| [Agent Tooling](resources/agent-tooling.json) | 5 |
| [Evaluation & Observability](resources/evaluation-observability.json) | 5 |

**24 resources across 4 catalogs.**

## Quick Start

Requirements: Node.js 20 or later.

1. Clone this repository.
2. Run `npm install`.
3. Run `npm run validate`.

## Project Structure

- `resources/` — curated JSON catalogs
- `scripts/` — validation scripts
- `os/` — experimental AI OS interface and server
- `.github/workflows/` — automated checks

## AI OS Status

The AI OS is experimental. Its task API currently requires an AI provider integration. It is not advertised as a production-ready agent execution service.

## Validation

Run `npm run validate` to check catalog structure, required fields, URLs, and duplicate entries.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the catalog schema, validate your changes, and submit a pull request.

## Security

See [SECURITY.md](SECURITY.md) for vulnerability reporting.

## License

See [LICENSE](LICENSE).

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


## Resource Health Audit

Run `npm run audit:resources` to audit all 24 catalog resources.

Timestamped JSON and Markdown reports are generated in `reports/`. Generated reports are excluded from Git.

### Audit checks
- GitHub URL and API availability.
- Canonical repository name and last push timestamp.
- Archived status and upstream description comparison.

### Example JSON report
```json
{
  "total": 24,
  "flagged": 1,
  "name": "Microsoft AutoGen",
  "archived": true,
  "flags": ["REPOSITORY_ARCHIVED"]
}
```

### Example Markdown report
| Resource | HTTP | API | Archived | Flag |
|---|---:|---:|---|---|
| LangGraph | 200 | 200 | No | None |
| Microsoft AutoGen | 200 | 200 | Yes | REPOSITORY_ARCHIVED |

### Archived-resource warning

Archived repositories are read-only and no longer actively maintained. They may remain useful as historical references, but contributors should evaluate maintenance and migration options before adopting them.

Microsoft AutoGen is archived. For new Microsoft agent projects, consider Microsoft Agent Framework. An archived warning does not mean the code is malicious or unusable.

### Audit flags
- `REPOSITORY_ARCHIVED`: repository is archived.
- `GITHUB_API_UNAVAILABLE`: API metadata could not be verified.
- `WEB_URL_UNAVAILABLE_OR_BLOCKED`: URL check failed or was blocked.
- `CANONICAL_NAME_MISMATCH`: canonical repository name differs.
- `NOT_A_GITHUB_ROOT_URL`: URL is not a GitHub repository root.

Network failures are review warnings, not proof that a repository was deleted.

## Validation

Run `npm run validate` to check catalog structure, required fields, URLs, and duplicate entries.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the catalog schema, validate your changes, and submit a pull request.

## Security

See [SECURITY.md](SECURITY.md) for vulnerability reporting.

## License

See [LICENSE](LICENSE).

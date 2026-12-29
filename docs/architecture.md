# Architecture

Tarif consists of three small layers:

1. Metadata collection
2. OpenAPI 3.1 generation
3. Built-in docs UI and CLI

## 1. Metadata collection

Route definitions and type declarations are recorded directly. Handler bodies are not parsed.

Collected fields:

- HTTP method and path (`/users/:id`)
- Short summary (`doc`)
- Path, query, and header parameters (`params`)
- Request body schema (`body`)
- Response schema and status codes (`res`, `status`)
- Tag / group (`tag`)
- Authorization the route needs (`auth`)
- Descriptions, allowed values, limits and examples of fields and parameters

The core stays independent of any web framework. [frameworks.md](frameworks.md) shows it with `iyi-web` and `kurt`.

## 2. OpenAPI 3.1 generation

Collected metadata is emitted as OpenAPI 3.1 JSON:

- `info` (title, version, description)
- `paths` (route entries with `:id` converted to `{id}`; a path parameter you did not declare is added as a string)
- `components.schemas` (object schemas referenced via `$ref`)
- `components.securitySchemes` (from `doc.auth`)

Output is served at `/openapi.json` and can also be exported to a file.

## 3. Built-in docs UI

`/docs` serves a single self-hosted HTML page with no external CDN or UI dependency. It fetches `/openapi.json`, renders endpoints grouped by tag, displays schemas, and includes a built-in request sender for live testing.

## Directory layout

```text
iyi-tarif/
├── src/
│   ├── check.iyi
│   ├── diff.iyi
│   ├── spec.iyi
│   └── tarif.iyi
├── docs/
│   ├── architecture.md
│   ├── frameworks.md
│   ├── frameworks.tr.md
│   └── syntax.md
├── examples/
├── site/
├── test/
│   ├── check_test.iyi
│   ├── diff_test.iyi
│   └── tarif_test.iyi
├── diff.iyi
├── main.iyi
├── serve.iyi
├── iyi.mod
├── README.md
└── README.tr.md
```

## Goals

- Zero changes to existing handler bodies and no runtime overhead.
- Deterministic output: the same declarations always produce the same `openapi.json`.
- Broken declarations stop the program at startup with a message naming the route: a duplicate route, an unknown method or status, a type that is not declared.

# Tarif

OpenAPI 3.1 documentation and interactive test UI for `iyi`.

Following `iyi`'s declaration-first design, Tarif does not inspect handler bodies. It reads route and type declarations, generates `openapi.json`, and serves an interactive docs page at `/docs`.

## Approach

- Minimal syntax: no duplicate definitions of existing routes or structs.
- Body-independent: reads declarations only.
- Standard output: OpenAPI 3.1 JSON / YAML.
- Single-call setup: mounts into an app with one line.

## Usage

```crystal
require "tarif"

Tarif.info(title: "Users API", version: "0.1.0")
Tarif.mount(app, path: "/docs")

get "/users/:id",
  doc: "Get a user by id",
  params: {id: Int64},
  res: User,
  status: [200, 404] do |ctx|
  # handler body
end
```

When the app runs:

- `/openapi.json` — OpenAPI 3.1 schema
- `/docs` — interactive documentation and test UI

Tarif also works standalone without `iyi-web` or `kurt`. See [examples/users_api.iyi](examples/users_api.iyi).

## CLI

```sh
Tarif export --out openapi.json
Tarif export --format yaml --out openapi.yaml
Tarif check
```

## Docs

- [Architecture](docs/architecture.md)
- [Syntax](docs/syntax.md)
- [Türkçe README](README.tr.md)

## Status

Early skeleton and design stage. `iyi-web` and `kurt` adapters are planned.

## License

MIT

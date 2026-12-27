# Tarif

OpenAPI 3.1 documentation and built-in interactive test UI for `iyi`.

Following `iyi`'s declaration-first design, Tarif does not read handler bodies. It builds `openapi.json` from route and schema declarations and serves a self-hosted `/docs` page with no external CDN or UI dependency.

## Current status

In the current prototype (`v0.1`), schemas and routes are registered explicitly via `ApiDoc` (`doc.schema(...)`, `doc.route(...)`). Automatic extraction from `iyi-web` / `kurt` route definitions and a CLI scanner (`Tarif export`, `Tarif check`) are planned next.

## Install from GitHub

Add Tarif to your `iyi.mod`:

```text
require github.com/hakansen/iyi-tarif
```

Or clone it locally while the repo is private:

```sh
git clone https://github.com/hakansen/iyi-tarif.git
```

## Quick start (new project)

1. Run `iyi init` to create `iyi.mod` and your entry file.
2. Copy or import `src/tarif.iyi`.
3. Define your API metadata, schemas, and routes, then serve `/docs` and `/openapi.json`:

```crystal
import std/http::{Server, Response}
import std/socket::{IyiSocket}
import src/tarif

doc = ApiDoc.new(title: "My API", version: "0.1.0", description: "My service")

doc.schema("HealthStatus", {"ok" => "Bool"})
doc.route(method: "GET", path: "/health", doc: "Health check", tag: "system", res: "HealthStatus", status: [200])

html = doc.ui_html("/openapi.json")
spec_json = doc.to_json

listener = IyiSocket.listen("127.0.0.1", 8080)
Server.serve(listener) do |req|
  case req.path
  when "/docs"
    Response.new(200, html, {"Content-Type" => "text/html; charset=utf-8"})
  when "/openapi.json"
    Response.new(200, spec_json, {"Content-Type" => "application/json; charset=utf-8"})
  when "/health"
    Response.new(200, "{\"ok\":true}", {"Content-Type" => "application/json; charset=utf-8"})
  else
    Response.new(404, "Not Found", {"Content-Type" => "text/plain"})
  end
end
```

4. Run it:

```sh
iyi run serve.iyi
```

Open `http://127.0.0.1:8080/docs`.

## Adding to an existing project

1. Import `src/tarif` in your server entry file.
2. Create one `ApiDoc` instance and declare your existing routes and request/response schemas.
3. Precompute `html = doc.ui_html("/openapi.json")` and `spec_json = doc.to_json` before `Server.serve` (keeps the handler thread-safe across all workers).
4. Add two routes to your existing request handler: `/docs` and `/openapi.json`.

Tarif does not modify your existing handlers or runtime behavior.

## Run the included example

```sh
iyi run main.iyi     # prints OpenAPI 3.1 JSON
iyi run serve.iyi    # starts live sample API + /docs on http://127.0.0.1:8080/docs
```

## Docs

- [Architecture](docs/architecture.md)
- [Syntax](docs/syntax.md)
- [Türkçe README](README.tr.md)

## License

MIT

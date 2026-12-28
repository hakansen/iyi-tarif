<img src="site/icon.svg" alt="" width="160" height="160">

# Tarif

Generates OpenAPI 3.1 and a docs page you can send requests from, for APIs written in [iyi](https://iyi.dev).

You declare the routes and data types of your API. Tarif turns them into `openapi.json` and a `/docs` page that your own server serves, with nothing loaded from a CDN. It does not read or change your handlers.

Website: [hakan.sen.com.tr/tarif](https://hakan.sen.com.tr/tarif/)  
Live demo: [hakan.sen.com.tr/tarif/demo](https://hakan.sen.com.tr/tarif/demo/docs)  
Docs and examples: [hakan.sen.com.tr/tarif/docs](https://hakan.sen.com.tr/tarif/docs/)

## Current status

In the current prototype (`v0.1`), schemas and routes are registered explicitly via `Tarif` (`doc.schema(...)`, `doc.route(...)`). Reading routes straight from web frameworks such as `iyi-web` and `kurt`, and a command-line scanner (`Tarif export`, `Tarif check`), are planned next.

## Install from GitHub

There is no release tag yet, so clone it:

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

doc = Tarif.new(title: "My API", version: "0.1.0", description: "My service")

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
2. Create one `Tarif` instance and declare your existing routes and request/response schemas.
3. Precompute `html = doc.ui_html("/openapi.json")` and `spec_json = doc.to_json` before `Server.serve` (keeps the handler thread-safe across all workers).
4. Add two routes to your existing request handler: `/docs` and `/openapi.json`.

Tarif does not modify your existing handlers or runtime behavior.

## Check for gaps

`doc.check` returns a line for every missing description, missing example, unknown type and unused schema. Print the lines, or add a test that expects none:

```crystal
assert_eq([] of String, doc.check)
```

## Run the included example

```sh
iyi run main.iyi     # prints OpenAPI 3.1 JSON
iyi run serve.iyi    # starts a live recipe API + /docs on http://127.0.0.1:8080/docs
iyi run examples/notes_api.iyi    # a small server with an API key, on port 8081
iyi run examples/orders_api.iyi   # every type and parameter
iyi run examples/export.iyi       # writes openapi.json to a file
iyi test             # runs test/tarif_test.iyi
```

## Docs

- [Architecture](docs/architecture.md)
- [Syntax](docs/syntax.md)
- [Türkçe README](README.tr.md)

## Credits

Tarif is an independent, personal project. It is written in [iyi](https://iyi.dev). Two other projects written in iyi, each by its own author, are worth a look:

- [kurt](https://iyikurt.com), an MVC web framework
- [kilim](https://kilim.tuntii.com), a GUI library

Tarif is not part of either project.

## License

MIT

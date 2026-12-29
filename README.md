<img src="site/icon.svg" alt="" width="160" height="160">

# Tarif

Makes the OpenAPI 3.1 document and a docs page you can send requests from, for APIs written in [iyi](https://iyi.dev).

You write down the routes and data types, Tarif makes `openapi.json` and the `/docs` page. Both live on your own server and load nothing from outside. Your handlers are left alone.

Website: [hakan.sen.com.tr/tarif](https://hakan.sen.com.tr/tarif/)  
Live demo: [hakan.sen.com.tr/tarif/demo](https://hakan.sen.com.tr/tarif/demo/docs)  
Docs and examples: [hakan.sen.com.tr/tarif/docs](https://hakan.sen.com.tr/tarif/docs/)

## Where it stands

This is an early version (`v0.1`). You write schemas and routes by hand with `doc.schema(...)` and `doc.route(...)`. Next up: reading routes from frameworks such as `iyi-web` and `kurt`, and a command line tool (`Tarif export`, `Tarif check`).

## Install from GitHub

In the folder that holds your `iyi.mod`:

```sh
iyi get github.com/hakansen/iyi-tarif
```

Versions are listed under [tags](https://github.com/hakansen/iyi-tarif/tags). To run the demo and the examples, clone the repository.

## Quick start (new project)

1. Run `iyi init` to create `iyi.mod` and your entry file.
2. Run `iyi get github.com/hakansen/iyi-tarif`.
3. Define your API metadata, schemas, and routes, then serve `/docs` and `/openapi.json`:

```crystal
import std/http::{Server, Response}
import std/socket::{IyiSocket}
import github.com/hakansen/iyi-tarif/src/tarif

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

1. Run `iyi get github.com/hakansen/iyi-tarif` and import `github.com/hakansen/iyi-tarif/src/tarif` in your server entry file.
2. Create one `Tarif` instance and declare your existing routes and request/response schemas.
3. Precompute `html = doc.ui_html("/openapi.json")` and `spec_json = doc.to_json` before `Server.serve` (keeps the handler thread-safe across all workers).
4. Add two routes to your existing request handler: `/docs` and `/openapi.json`.

## Finding what is missing

`doc.check` lists missing descriptions and examples, unknown types and unused schemas, one line each. Print them, or put this in a test:

```crystal
assert_eq([] of String, doc.check)
```

`doc.check_response` compares an answer your server gave with the document: undeclared routes and statuses, missing or extra fields, wrong types and values. The list is empty when they agree:

```crystal
assert_eq([] of String, doc.check_response("GET", "/users/1", 200, body))
```

## What changed between versions

```sh
iyi run diff.iyi -- old.json new.json
```

Run it in a clone. It lists what can break a client apart from what is safe, and exits with 1 when something can break. In a test, import `github.com/hakansen/iyi-tarif/src/diff` and use `TarifDiff.new(old, new).breaking`. It reads any OpenAPI 3.1 JSON.

## With iyi-web and kurt

iyi-web makes its own `openapi.json`; Tarif's page can show it. [examples/iyi_web](examples/iyi_web) is a complete example. For kurt, see the [docs](https://hakan.sen.com.tr/tarif/docs/#frameworks).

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

## Other projects written in iyi

Tarif is my personal project, written in [iyi](https://iyi.dev). Two more projects written in iyi, by other developers:

- [kurt](https://iyikurt.com), an MVC web framework
- [kilim](https://kilim.tuntii.com), a GUI library

## License

MIT

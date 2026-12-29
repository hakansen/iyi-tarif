<img src="site/icon.svg" alt="" width="160" height="160">

# Tarif

A docs page you can send requests from, and tests that keep the document true, for APIs written in [iyi](https://iyi.dev).

- **A page** for any OpenAPI 3.1 document, in English or Turkish. It lives on your own server and loads nothing from outside.
- **A check** that compares what your server answers with what the document says.
- **A diff** that tells you which changes can break a client.
- **The document itself**, if you have none: you write down the routes and types, Tarif makes `openapi.json`. Your handlers are left alone.

### Do you need it?

| You use | What Tarif does for you |
| --- | --- |
| iyi-web with typed routes | iyi-web already makes the document, so don't write it again. Use the page, the check and the diff on it. |
| iyi-web without types, or kurt | Makes the document from what you declare, and the rest. |
| `std/http` | The same. |

Website: [hakan.sen.com.tr/tarif](https://hakan.sen.com.tr/tarif/)  
Live demo: [hakan.sen.com.tr/tarif/demo](https://hakan.sen.com.tr/tarif/demo/docs)  
Docs and examples: [hakan.sen.com.tr/tarif/docs](https://hakan.sen.com.tr/tarif/docs/)

## Where it stands

This is an early version (`v0.4`). Tarif does not read routes from your code: where there is no document yet, you write them with `doc.schema(...)` and `doc.route(...)`.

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

When `openapi.json` comes from somewhere else, such as iyi-web, `TarifCheck` does the same with the file:

```crystal
import github.com/hakansen/iyi-tarif/src/check

api = TarifCheck.new(openapi_json)
assert_eq([] of String, api.check_response("GET", "/users/1", 200, body))
```

After the last answer, `api.untested` lists the routes and statuses your tests never reached:

```
POST /users: no answer with 409
DELETE /users/{id}: never asked for
```

For a document written with Tarif, start from `TarifCheck.new(doc.to_json)`.

## What changed between versions

```sh
iyi run diff.iyi -- old.json new.json
```

Run it in a clone. It lists what can break a client apart from what is safe, and exits with 1 when something can break. In a test, import `github.com/hakansen/iyi-tarif/src/diff` and use `TarifDiff.new(old, new).breaking`. It reads any OpenAPI 3.1 JSON.

## With iyi-web and kurt

[docs/frameworks.md](docs/frameworks.md) goes from installing to a passing test in both. [examples/iyi_web](examples/iyi_web) is an iyi-web API you can run.

## Run the included example

```sh
iyi run main.iyi     # prints OpenAPI 3.1 JSON
iyi run serve.iyi    # starts a live recipe API + /docs on http://127.0.0.1:8080/docs
iyi run examples/notes_api.iyi    # a small server with an API key, on port 8081
iyi run examples/orders_api.iyi   # every type and parameter
iyi run examples/export.iyi       # writes openapi.json to a file
iyi test             # runs the tests
```

## Docs

- [Architecture](docs/architecture.md)
- [Syntax](docs/syntax.md)
- [With iyi-web and kurt](docs/frameworks.md)
- [Türkçe README](README.tr.md)

## Other projects written in iyi

Tarif is my personal project, written in [iyi](https://iyi.dev). Two more projects written in iyi, by other developers:

- [kurt](https://iyikurt.com), an MVC web framework
- [kilim](https://kilim.tuntii.com), a GUI library

## License

MIT

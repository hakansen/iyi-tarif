# Syntax

Tarif is meant to stay short and readable, without separate config files or verbose comment blocks.

## Setup

```crystal
import src/tarif

doc = Tarif.new(
  title: "Users API",
  version: "0.1.0",
  description: "Example API documented with Tarif"
)
```

Behind a proxy prefix, add `server: "/prefix"`. It goes into `servers` in the document, and the docs page puts it in front of every path it requests.

## Schemas

```crystal
doc.schema("User", {
  "id"    => "Int64",
  "name"  => "String",
  "email" => "String",
})

doc.schema("CreateUserRequest", {
  "name"  => "String",
  "email" => "String",
})
```

## Routes

```crystal
doc.route(
  method: "GET",
  path: "/users",
  doc: "List users",
  tag: "users",
  params: [
    ParamDoc.new("page", "query", "Int32", false),
    ParamDoc.new("limit", "query", "Int32", false),
  ],
  res: "Array(User)",
  status: [200]
)

doc.route(
  method: "POST",
  path: "/users",
  doc: "Create a new user",
  tag: "users",
  body: "CreateUserRequest",
  res: "User",
  status: [201, 400]
)
```

## Types

| Type | OpenAPI schema |
| --- | --- |
| `String`, `Bool` | `string`, `boolean` |
| `Int32`, `Int64`, `UInt8` and the other integers | `integer` |
| `Float32`, `Float64` | `number` |
| `Time` | `string` with format `date-time` |
| `Array(User)` | `array` with `User` as its items |
| `Hash(String, Int32)` | `object` whose values are integers |
| `String?`, `User \| Nil` | either the type or `null` |
| `JSON::Any` | any value |
| `User` | a reference to `doc.schema("User", ...)` |

Any other name must be declared with `doc.schema`, otherwise `to_json` stops and names it.

## Output

```crystal
json = doc.to_json
html = doc.ui_html("/openapi.json")
html = doc.ui_html("/openapi.json", lang: "tr")  # the page's labels in Turkish
```

## Planned CLI

```sh
Tarif export
Tarif export --out api/openapi.json
Tarif export --format yaml --out api/openapi.yaml
Tarif check
```

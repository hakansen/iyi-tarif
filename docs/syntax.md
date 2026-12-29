# Syntax

Tarif is meant to stay short and readable, without separate config files or verbose comment blocks.

## Setup

```crystal
import github.com/hakansen/iyi-tarif/src/tarif

doc = Tarif.new(
  title: "Users API",
  version: "0.1.0",
  description: "Example API documented with Tarif"
)
```

Behind a proxy prefix, add `server: "/prefix"`. It goes into `servers` in the document, and the docs page puts it in front of every path it requests.

`doc.server("https://test.example.com", doc: "Test")` adds another address. With two or more, the docs page asks which one to send to and keeps a separate token for each.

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

A field is required unless its type allows null. `doc.field` adds a description, allowed values, limits, a default and an example:

```crystal
doc.field("User", "name", doc: "Shown on the profile", min: 1, max: 80, example: "Ayşe")
```

`min` and `max` limit a number, or the length of a `String`. `ParamDoc.new` takes the same arguments.

## Authorization and errors

```crystal
doc.auth("token", "bearer")
doc.auth("key", "apikey", header: "X-API-Key")
doc.schema("Error", {"error" => "String"})
doc.errors("Error")  # the body of every status of 400 and above

doc.route(method: "DELETE", path: "/users/:id", status: [204, 404], auth: "token")
```

The kind is `bearer`, `basic` or `apikey`.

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

`deprecated: true` marks a route, a `doc.field` or a `ParamDoc` that still works but should no longer be used. The docs page strikes it through:

```crystal
doc.route(method: "GET", path: "/members", doc: "List members, use /users instead", res: "Array(User)", deprecated: true)
```

## Types

| Type | OpenAPI schema |
| --- | --- |
| `String`, `Bool` | `string`, `boolean` |
| `Int32`, `Int64`, `UInt8` and the other integers | `integer` with its size as the format, `int32` |
| `Float32`, `Float64` | `number` with format `float` or `double` |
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
yaml = doc.to_yaml  # the same document as YAML
html = doc.ui_html("/openapi.json")
html = doc.ui_html("/openapi.json", lang: "tr")  # the page's labels in Turkish
html = doc.ui_html("/openapi.json", icon: "/favicon.svg")  # your own tab icon
```

## Check

```crystal
doc.check.each { |line| puts line }  # what is missing or wrong, one line each
assert_eq([] of String, doc.check)   # the same in a test
```

It reports routes and parameters without a description, request body fields without an example, unknown types and authorizations, and schemas no route uses.

`check_response` compares one answer of the server with the document. The path is the one that was asked for, without the server's address:

```crystal
assert_eq([] of String, doc.check_response("GET", "/users/1", 200, body))
```

It reports routes and statuses that are not declared, missing and extra fields, and values that do not fit their type, `values`, `min` or `max`. Redirects and `HEAD` answers are checked by status only. Headers are not checked.

## Check an existing document

```crystal
import github.com/hakansen/iyi-tarif/src/check

api = TarifCheck.new(openapi_json, also: [404])
api.check_response("GET", "/users/1", 200, body) # => []
```

It reads any OpenAPI 3.1 JSON. `also` lists statuses that pass although the document leaves them out. Only JSON answers are compared, and `pattern` and formats other than `date-time` are not looked at.

```crystal
api.untested.each { |line| puts line }  # routes and statuses check_response was never given
```

Call it after the last answer, on the same `TarifCheck`. An answer counts even when it differs from the document, and a `HEAD` request does not count for the `GET` route. For a document written with Tarif, use `TarifCheck.new(doc.to_json)`; `doc.check_response` keeps no record.

## Diff

```crystal
import github.com/hakansen/iyi-tarif/src/diff

diff = TarifDiff.new(old_json, new_json)
diff.changes.each { |c| puts "#{c.breaking ? "breaks" : "safe"}: #{c.text}" }
diff.breaking  # only the ones that can break a client
```

`iyi run diff.iyi -- old.json new.json` prints the same from the command line.

## Planned CLI

```sh
Tarif export
Tarif export --out api/openapi.json
Tarif export --format yaml --out api/openapi.yaml
Tarif check
```

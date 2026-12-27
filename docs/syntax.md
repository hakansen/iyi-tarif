# Syntax

Tarif is meant to stay short and readable, without separate config files or verbose comment blocks.

## Setup

```crystal
import src/tarif

doc = ApiDoc.new(
  title: "Users API",
  version: "0.1.0",
  description: "Example API documented with Tarif"
)
```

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

## Output

```crystal
json = doc.to_json
html = doc.ui_html("/openapi.json")
```

## Planned CLI

```sh
Tarif export
Tarif export --out api/openapi.json
Tarif export --format yaml --out api/openapi.yaml
Tarif check
```

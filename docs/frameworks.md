# With iyi-web and kurt

English | [Türkçe](frameworks.tr.md)

## iyi-web

In your project folder:

```sh
iyi get github.com/sdogruyol/iyi-web --as web
iyi get github.com/hakansen/iyi-tarif
```

### When your routes have types

[iyi-web](https://github.com/sdogruyol/iyi-web) makes `openapi.json` from routes that name their types, so you don't declare anything twice. Give Tarif's page that address. `docs: nil` turns off iyi-web's own page, which would sit at `/docs` too.

`todos.iyi`

```crystal
module todos

import std/json::{serializable}
import web/iyi_web/router::{Router}
import web/iyi_web/failure::{StatusError}
import github.com/hakansen/iyi-tarif/src/tarif

pub struct Todo
  getter id : Int32
  getter title : String
  derive serializable

  pub def initialize(@id : Int32, @title : String)
  end
end

pub def todo_routes : Router
  page = Tarif.new(title: "Todos").ui_html("/openapi.json")
  router = Router.new
  router.openapi("Todos", "1.0.0", docs: nil)
  router.get "/docs" do |env|
    env.html(page)
  end
  router.get "/todos/:id", path: Int32, response: Todo, summary: "One todo" do |env, id|
    id == 1 ? Todo.new(1, "Buy lentils") : StatusError.new(404)
  end
  router
end
```

`app.iyi`

```crystal
import web/iyi_web/dsl::*
import todos::{todo_routes}

mount "/", todo_routes
run
```

Run `iyi run app.iyi` and open `http://localhost:3000/docs`. iyi-web lists `/docs` among the routes as well. For the page in Turkish, write `ui_html("/openapi.json", lang: "tr")`.

To test that the answers match, read that same document with `TarifCheck`. You write no schema here either:

`todos_test.iyi`

```crystal
module todos_test

import web/iyi_web/router::{RouteHandler}
import web/iyi_web/harness::*
import todos::{todo_routes}
import github.com/hakansen/iyi-tarif/src/check

app = RouteHandler.new(todo_routes)
api = TarifCheck.new(dispatch(app, "GET", "/openapi.json").response.body, also: [404])

["/todos/1", "/todos/9"].each do |path|
  request = http_request("GET", path)
  request.headers["Accept"] = "application/json"
  res = dispatch(app, request).response
  assert_eq([] of String, api.check_response("GET", path, res.status_code, res.body))
end
```

iyi-web does not put the 404 of a `StatusError` in the document, `also: [404]` lets it pass. Take it out and the test names the route that answers with a status the document does not have.

On the same `api`, `untested` lists what the test left out. The page at `/docs` is in that list too, because its route is in the document. It has no type, so iyi-web says nothing about its body, and `check_response` would report the HTML as a difference. Give only the status:

```crystal
api.check_response("GET", "/docs", 200)
api.untested.each { |line| puts line }
```

Any other route without `response:` that sends a body needs the same.

### When they do not

A plain `get "/notes" do |env|` tells iyi-web nothing about the answer. Declare those routes with Tarif, next to the routes themselves:

`notes.iyi`

```crystal
module notes

import web/iyi_web/router::{Router}
import github.com/hakansen/iyi-tarif/src/tarif

pub def notes_doc : Tarif
  doc = Tarif.new(title: "Notes API", version: "1.0.0")
  doc.schema("Note", {"text" => "String"})
  doc.field("Note", "text", doc: "What to remember", example: "Water the plants")
  doc.route(method: "GET", path: "/notes", doc: "Every note", tag: "Notes", res: "Array(Note)")
  doc
end

pub def notes_routes : Router
  page = notes_doc.ui_html("/openapi.json")
  spec = notes_doc.to_json
  router = Router.new
  router.get "/notes" do |env|
    env.json([{"text" => "Water the plants"}])
  end
  router.get "/docs" do |env|
    env.html(page)
  end
  router.get "/openapi.json" do |env|
    env.json(spec)
  end
  router
end
```

`app.iyi`

```crystal
import web/iyi_web/dsl::*
import notes::{notes_routes}

mount "/", notes_routes
run
```

This test fails when the answer and the document drift apart. Run it with `iyi test`:

`notes_test.iyi`

```crystal
module notes_test

import web/iyi_web/router::{RouteHandler}
import web/iyi_web/harness::*
import notes::{notes_doc, notes_routes}

request = http_request("GET", "/notes")
request.headers["Accept"] = "application/json"
res = dispatch(RouteHandler.new(notes_routes), request).response
assert_eq([] of String, notes_doc.check_response("GET", "/notes", res.status_code, res.body))
```

[examples/iyi_web](../examples/iyi_web) has a typed API with a test for each answer, errors included.

## kurt

[kurt](https://iyikurt.com) sends requests to controllers and does not know the types they answer with, so you write those down. The steps below start from a new application. In one you already have, begin at `iyi get`.

```sh
kurt new songs
cd songs
kurt generate scaffold Song title:string minutes:int
kurt db:migrate
iyi get github.com/hakansen/iyi-tarif
```

Create a `lib` folder for the declarations. Files there can be imported from the whole application, tests too.

`lib/api_doc.iyi`

```crystal
module api_doc

import github.com/hakansen/iyi-tarif/src/tarif

pub def api_doc : Tarif
  doc = Tarif.new(title: "Songs API", version: "1.0.0")
  doc.schema("Song", {"id" => "Int64", "title" => "String", "minutes" => "Int32?"})
  doc.schema("Error", {"error" => "String"})
  doc.errors("Error")
  doc.route(method: "GET", path: "/api/songs", doc: "List songs", tag: "Songs", res: "Array(Song)")
  doc.route(
    method: "GET",
    path: "/api/songs/:id",
    doc: "One song",
    tag: "Songs",
    params: [ParamDoc.new("id", "path", "Int64", example: 1)],
    res: "Song",
    status: [200, 404]
  )
  doc
end
```

The controller that answers with JSON:

`app/controllers/api_songs_controller.iyi`

```crystal
class ApiSongsController < ApplicationController
  def index
    json(Song.order(:id).all!.map { |s| {id: s.id, title: s.title, minutes: s.minutes} })
  end

  def show
    song = Song.find(params[:id])!
    json({id: song.id, title: song.title, minutes: song.minutes})
  end
end
```

One more for the page and the document:

`app/controllers/docs_controller.iyi`

```crystal
import api_doc::{api_doc}

class DocsController < ApplicationController
  def index
    @env.html(api_doc.ui_html("/openapi.json"))
    nil
  end

  def spec
    @env.json(api_doc.to_json)
    nil
  end
end
```

Add these to the end of `config/routes.iyi`:

`config/routes.iyi`

```crystal
get "/docs", DocsController, :index
get "/openapi.json", DocsController, :spec
namespace "api" do
  get "/songs", ApiSongsController, :index
  get "/songs/:id", ApiSongsController, :show
end
```

`kurt dev` starts the application, the page is at `/docs`. The test below asks for a list, a song and a song that does not exist. Run it with `kurt test`:

`test/api_test.iyi`

```crystal
import api_doc::{api_doc}

Song.delete_all.as(Int64)
song = Song.new({"title" => "Uzun ince", "minutes" => "5"})
song.save.as(Bool)

app = RouteHandler.new(routes)
["/api/songs", "/api/songs/#{song.id}", "/api/songs/999999"].each do |path|
  request = http_request("GET", path)
  request.headers["Accept"] = "application/json"
  res = dispatch(app, request).response
  assert_eq([] of String, api_doc.check_response("GET", path, res.status_code, res.body))
end
```

Keep the `Accept` line. Without it kurt answers a missing song with an HTML page, and so it will for a client that does not ask for JSON.

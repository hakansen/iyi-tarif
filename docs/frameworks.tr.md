# iyi-web ve kurt ile kullanmak

[English](frameworks.md) | Türkçe

## iyi-web

Proje klasörünüzde:

```sh
iyi get github.com/sdogruyol/iyi-web --as web
iyi get github.com/hakansen/iyi-tarif
```

### Route'larınızda tip varsa

[iyi-web](https://github.com/sdogruyol/iyi-web), tipi yazılmış route'lardan `openapi.json` dosyasını kendisi üretir, hiçbir şeyi ikinci kez tanımlamazsınız. Tarif'in sayfasına bu adresi verin. `docs: nil`, iyi-web'in yine `/docs` adresinde açılacak kendi sayfasını kapatır.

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

`iyi run app.iyi` çalıştırıp `http://localhost:3000/docs` adresini açın. iyi-web, listeye `/docs` adresini de ekler. Sayfanın Türkçe olması için `ui_html("/openapi.json", lang: "tr")` yazın.

Cevapların belgeye uyduğunu test etmek için aynı belgeyi `TarifCheck` ile okuyun. Burada da şema yazmazsınız:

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

iyi-web, `StatusError` ile dönen 404'ü belgeye yazmaz, `also: [404]` buna izin verir. Onu silerseniz test, belgede olmayan bir durum koduyla cevap veren route'u söyler.

Aynı `api` üzerinde `untested`, testin atladıklarını listeler. Route'u belgede olduğu için `/docs` sayfası da listeye girer. Tipi olmadığından iyi-web gövdesi hakkında bir şey yazmaz, `check_response` de HTML'i fark sayar. Bu yüzden yalnızca durum kodunu verin:

```crystal
api.check_response("GET", "/docs", 200)
api.untested.each { |line| puts line }
```

Gövde gönderen ama `response:` yazılmamış diğer route'lar için de böyle yapın.

### Tip yoksa

Düz bir `get "/notes" do |env|` satırından iyi-web cevabın ne olduğunu bilemez. Bu route'ları Tarif ile, hemen yanlarında tanımlayın:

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

Cevap belgeden ayrılırsa bu test kalır. `iyi test` ile çalıştırın:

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

[examples/iyi_web](../examples/iyi_web) klasöründe tipli bir API ve hatalar dahil her cevabın testi var.

## kurt

[kurt](https://iyikurt.com) istekleri controller'lara gönderir, onların hangi tipte cevap verdiğini bilmez. Tipleri siz yazarsınız. Aşağıdaki adımlar yeni bir uygulamayla başlıyor, uygulamanız varsa `iyi get` satırından devam edin.

```sh
kurt new songs
cd songs
kurt generate scaffold Song title:string minutes:int
kurt db:migrate
iyi get github.com/hakansen/iyi-tarif
```

Tanımlar için bir `lib` klasörü açın. Buradaki dosyaları testler dahil uygulamanın her yerinden import edebilirsiniz.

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

JSON döndüren controller:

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

Sayfa ve belge için bir tane daha:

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

`config/routes.iyi` dosyasının sonuna ekleyin:

`config/routes.iyi`

```crystal
get "/docs", DocsController, :index
get "/openapi.json", DocsController, :spec
namespace "api" do
  get "/songs", ApiSongsController, :index
  get "/songs/:id", ApiSongsController, :show
end
```

`kurt dev` uygulamayı başlatır, sayfa `/docs` adresinde açılır. Aşağıdaki test listeyi, bir şarkıyı ve olmayan bir şarkıyı ister. `kurt test` ile çalıştırın:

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

`Accept` satırını silmeyin. O olmadan kurt, bulunamayan şarkı için HTML sayfası döndürür. JSON istediğini belirtmeyen istemciler de aynı cevabı alır.

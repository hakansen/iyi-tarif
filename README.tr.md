<img src="site/icon.svg" alt="" width="160" height="160">

# Tarif

[iyi](https://iyi.dev) ile yazılan API'lerin OpenAPI 3.1 belgesini ve istek atılabilen doküman sayfasını çıkarır.

Route'ları ve veri tiplerini siz yazarsınız, Tarif de `openapi.json` ile `/docs` sayfasını hazırlar. İkisi de kendi sunucunuzda durur, dışarıdan dosya çekmez. Handler'larınıza dokunmaz.

Web sitesi: [hakan.sen.com.tr/tarif](https://hakan.sen.com.tr/tarif/tr/)  
Canlı demo: [hakan.sen.com.tr/tarif/demo](https://hakan.sen.com.tr/tarif/demo/docs/tr)  
Dokümanlar ve örnekler: [hakan.sen.com.tr/tarif/docs/tr](https://hakan.sen.com.tr/tarif/docs/tr/)

## Şu anki hâli

Bu daha ilk sürüm (`v0.1`). Şemaları ve route'ları `doc.schema(...)` ve `doc.route(...)` ile elle yazıyorsunuz. Sırada route'ları `iyi-web` ve `kurt` gibi framework'lerden okumak ve bir komut satırı aracı (`Tarif export`, `Tarif check`) var.

## GitHub'dan kurulum

`iyi.mod` dosyanızın olduğu klasörde:

```sh
iyi get github.com/hakansen/iyi-tarif
```

Sürümler [etiketler](https://github.com/hakansen/iyi-tarif/tags) sayfasında. Demoyu ve örnekleri çalıştırmak için depoyu klonlayın.

## Yeni projede kullanım

1. `iyi init` ile `iyi.mod` ve giriş dosyanızı oluşturun.
2. `iyi get github.com/hakansen/iyi-tarif` çalıştırın.
3. API bilgisini, şemaları ve route'ları tanımlayıp `/docs` ve `/openapi.json` uçlarını yayınlayın:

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

4. Çalıştırın:

```sh
iyi run serve.iyi
```

Tarayıcıda `http://127.0.0.1:8080/docs` adresini açın.

## Var olan projeye ekleme

1. `iyi get github.com/hakansen/iyi-tarif` çalıştırın, sunucu giriş dosyanıza `import github.com/hakansen/iyi-tarif/src/tarif` ekleyin.
2. Tek bir `Tarif` örneği oluşturup mevcut route'larınızı ve istek/yanıt şemalarınızı tanımlayın.
3. `Server.serve` öncesinde `html = doc.ui_html("/openapi.json")` ve `spec_json = doc.to_json` satırlarını hazırlayın (tüm worker thread'lerde güvenle paylaşılır).
4. Mevcut request handler'ınıza `/docs` ve `/openapi.json` yollarını ekleyin.

## Eksikleri bulmak

`doc.check` eksik açıklama ve örnekleri, bilinmeyen tipleri, kullanılmayan şemaları satır satır verir. Ekrana yazdırabilir ya da teste koyabilirsiniz:

```crystal
assert_eq([] of String, doc.check)
```

`doc.check_response` sunucunuzun verdiği cevabı belgeyle karşılaştırır: tanımlanmamış route ve durum kodları, eksik veya fazla alanlar, yanlış tip ve değerler. İkisi uyuşuyorsa liste boştur:

```crystal
assert_eq([] of String, doc.check_response("GET", "/users/1", 200, body))
```

## Sürümler arasında ne değişti

```sh
iyi run diff.iyi -- eski.json yeni.json
```

Klonladığınız depoda çalıştırın. İstemciyi bozabilecek değişiklikleri zararsız olanlardan ayrı listeler, bozabilecek bir şey varsa 1 ile çıkar. Testte `github.com/hakansen/iyi-tarif/src/diff` modülünü import edip `TarifDiff.new(eski, yeni).breaking` kullanın. Her OpenAPI 3.1 JSON belgesini okur.

## iyi-web ve kurt ile

iyi-web kendi `openapi.json` dosyasını üretir, Tarif'in sayfası bunu gösterebilir. Tam örnek [examples/iyi_web](examples/iyi_web) klasöründe. kurt için [dokümana](https://hakan.sen.com.tr/tarif/docs/tr/#frameworks) bakın.

## Örnek projeyi çalıştırma

```sh
iyi run main.iyi     # OpenAPI 3.1 JSON çıktısını yazdırır
iyi run serve.iyi    # http://127.0.0.1:8080/docs altında canlı tarif API'si + arayüzü başlatır
iyi run examples/notes_api.iyi    # API anahtarlı küçük bir sunucu, 8081 portunda
iyi run examples/orders_api.iyi   # bütün tipler ve parametreler
iyi run examples/export.iyi       # openapi.json dosyasını yazar
iyi test             # test/tarif_test.iyi dosyasını çalıştırır
```

## Dokümanlar

- [Mimari](docs/architecture.md)
- [Sözdizimi](docs/syntax.md)
- [English README](README.md)

## iyi ile yazılan başka projeler

Tarif, [iyi](https://iyi.dev) ile yazdığım kişisel bir proje. iyi ile yazılmış, başka geliştiricilere ait iki proje daha:

- [kurt](https://iyikurt.com): MVC web framework'ü
- [kilim](https://kilim.tuntii.com): arayüz kütüphanesi

## Lisans

MIT

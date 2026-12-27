# Tarif

`iyi` projeleri için OpenAPI 3.1 dokümantasyonu ve gömülü, dış bağımlılıksız etkileşimli test arayüzü.

`iyi`'nin bildirim odaklı yapısına uygun olarak handler gövdelerini okumaz; route ve şema bildirimlerinden `openapi.json` üretir ve `/docs` altında herhangi bir CDN veya üçüncü parti UI kullanmadan kendi arayüzünü sunar.

## Mevcut durum

Şu anki prototipte (`v0.1`) şemalar ve route'lar `ApiDoc` üzerinden (`doc.schema(...)`, `doc.route(...)`) açıkça tanımlanır. `iyi-web` / `kurt` route tanımlarından otomatik çıkarım ve CLI tarayıcısı (`Tarif export`, `Tarif check`) bir sonraki aşamada eklenecektir.

## GitHub'dan kurulum

`iyi.mod` dosyanıza ekleyin:

```text
require github.com/hakansen/iyi-tarif
```

Repo private olduğu sürece yerel olarak klonlayıp kullanabilirsiniz:

```sh
git clone https://github.com/hakansen/iyi-tarif.git
```

## Yeni projede kullanım

1. `iyi init` ile `iyi.mod` ve giriş dosyanızı oluşturun.
2. `src/tarif.iyi` dosyasını projenize alın veya import edin.
3. API bilgisini, şemaları ve route'ları tanımlayıp `/docs` ve `/openapi.json` uçlarını yayınlayın:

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

4. Çalıştırın:

```sh
iyi run serve.iyi
```

Tarayıcıda `http://127.0.0.1:8080/docs` adresini açın.

## Eski (mevcut) projeye ekleme

1. Sunucu giriş dosyanızda `import src/tarif` ekleyin.
2. Tek bir `ApiDoc` örneği oluşturup mevcut route'larınızı ve istek/yanıt şemalarınızı tanımlayın.
3. `Server.serve` öncesinde `html = doc.ui_html("/openapi.json")` ve `spec_json = doc.to_json` satırlarını hazırlayın (tüm worker thread'lerde güvenle paylaşılır).
4. Mevcut request handler'ınıza `/docs` ve `/openapi.json` yollarını ekleyin.

Tarif mevcut handler kodlarınıza veya çalışma zamanı davranışınıza dokunmaz.

## Örnek projeyi çalıştırma

```sh
iyi run main.iyi     # OpenAPI 3.1 JSON çıktısını yazdırır
iyi run serve.iyi    # http://127.0.0.1:8080/docs altında canlı örnek API + arayüzü başlatır
```

## Dokümanlar

- [Mimari](docs/architecture.md)
- [Sözdizimi](docs/syntax.md)
- [English README](README.md)

## Lisans

MIT

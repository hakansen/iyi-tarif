<img src="site/icon.svg" alt="" width="160" height="160">

# Tarif

[iyi](https://iyi.dev) ile yazılan API'ler için istek atılabilen bir doküman sayfası ve belgenin doğru kalmasını sağlayan testler.

- **Sayfa:** Her OpenAPI 3.1 belgesini Türkçe veya İngilizce gösterir. Kendi sunucunuzda durur, dışarıdan dosya çekmez.
- **Denetim:** Sunucunuzun verdiği cevabı belgede yazanla karşılaştırır.
- **Sürüm farkı:** Hangi değişikliğin istemcileri bozabileceğini söyler.
- **Belgenin kendisi:** Belgeniz yoksa route'ları ve tipleri siz yazarsınız, Tarif `openapi.json` dosyasını hazırlar. Handler'larınıza dokunmaz.

### Size lazım mı?

| Kullandığınız | Tarif ne işe yarar |
| --- | --- |
| Tipli route'larla iyi-web | Belgeyi iyi-web zaten üretiyor, yeniden yazmayın. Sayfayı, denetimi ve sürüm farkını o belgeyle kullanın. |
| Tipsiz iyi-web veya kurt | Tanımlarınızdan belgeyi üretir, kalanı da aynı şekilde kullanırsınız. |
| `std/http` | Aynısı. |

Web sitesi: [hakan.sen.com.tr/tarif](https://hakan.sen.com.tr/tarif/tr/)  
Canlı demo: [hakan.sen.com.tr/tarif/demo](https://hakan.sen.com.tr/tarif/demo/docs/tr)  
Dokümanlar ve örnekler: [hakan.sen.com.tr/tarif/docs/tr](https://hakan.sen.com.tr/tarif/docs/tr/)

## Şu anki hâli

Proje daha yolun başında (`v0.4`). Tarif route'ları kodunuzdan okumaz. Hazır bir belgeniz yoksa `doc.schema(...)` ve `doc.route(...)` ile siz yazarsınız.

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

`openapi.json` başka yerden geliyorsa, örneğin iyi-web'den, `TarifCheck` aynı işi o dosyayla yapar:

```crystal
import github.com/hakansen/iyi-tarif/src/check

api = TarifCheck.new(openapi_json)
assert_eq([] of String, api.check_response("GET", "/users/1", 200, body))
```

Son cevaptan sonra `api.untested`, testlerinizin hiç uğramadığı route'ları ve durum kodlarını sıralar:

```
POST /users: no answer with 409
DELETE /users/{id}: never asked for
```

Belgeyi Tarif ile yazdıysanız `TarifCheck.new(doc.to_json)` ile başlayın.

## Sürümler arasında ne değişti

```sh
iyi run diff.iyi -- eski.json yeni.json
```

Klonladığınız depoda çalıştırın. İstemciyi bozabilecek değişiklikleri zararsız olanlardan ayrı listeler, bozabilecek bir şey varsa 1 ile çıkar. Testte `github.com/hakansen/iyi-tarif/src/diff` modülünü import edip `TarifDiff.new(eski, yeni).breaking` kullanın. Her OpenAPI 3.1 JSON belgesini okur.

## iyi-web ve kurt ile

Kurulumdan çalışan teste kadar bütün adımlar [docs/frameworks.tr.md](docs/frameworks.tr.md) dosyasında. Çalıştırıp bakabileceğiniz iyi-web örneği [examples/iyi_web](examples/iyi_web) klasöründe.

## Örnek projeyi çalıştırma

```sh
iyi run main.iyi     # OpenAPI 3.1 JSON çıktısını yazdırır
iyi run serve.iyi    # http://127.0.0.1:8080/docs altında canlı tarif API'si + arayüzü başlatır
iyi run examples/notes_api.iyi    # API anahtarlı küçük bir sunucu, 8081 portunda
iyi run examples/orders_api.iyi   # bütün tipler ve parametreler
iyi run examples/export.iyi       # openapi.json dosyasını yazar
iyi test             # testleri çalıştırır
```

## Dokümanlar

- [Mimari](docs/architecture.md)
- [Sözdizimi](docs/syntax.md)
- [iyi-web ve kurt ile kullanmak](docs/frameworks.tr.md)
- [English README](README.md)

## iyi ile yazılan başka projeler

Tarif, [iyi](https://iyi.dev) ile yazdığım kişisel bir proje. iyi ile yazılmış, başka geliştiricilere ait iki proje daha:

- [kurt](https://iyikurt.com): MVC web framework'ü
- [kilim](https://kilim.tuntii.com): arayüz kütüphanesi

## Lisans

MIT

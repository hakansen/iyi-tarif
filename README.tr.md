<img src="site/icon.svg" alt="" width="160" height="160">

# Tarif

[iyi](https://iyi.dev) ile yazılan API'ler için OpenAPI 3.1 belgesi ve istek gönderebileceğiniz bir dokümantasyon sayfası üretir.

API'nizin route'larını ve veri tiplerini siz bildirirsiniz. Tarif bunlardan `openapi.json` dosyasını ve `/docs` sayfasını üretir. İkisini de kendi sunucunuz yayınlar, CDN'den hiçbir şey yüklenmez. Handler'larınızı okumaz ve değiştirmez.

Web sitesi: [hakan.sen.com.tr/tarif](https://hakan.sen.com.tr/tarif/tr/)  
Canlı demo: [hakan.sen.com.tr/tarif/demo](https://hakan.sen.com.tr/tarif/demo/docs/tr)  
Dokümanlar ve örnekler: [hakan.sen.com.tr/tarif/docs/tr](https://hakan.sen.com.tr/tarif/docs/tr/)

## Mevcut durum

Şu anki prototipte (`v0.1`) şemalar ve route'lar `Tarif` üzerinden (`doc.schema(...)`, `doc.route(...)`) açıkça tanımlanır. Route'ları `iyi-web` ve `kurt` gibi web çatılarından doğrudan okumak ve bir komut satırı tarayıcısı (`Tarif export`, `Tarif check`) sıradaki işler.

## GitHub'dan kurulum

Henüz sürüm etiketi yok, klonlayarak kullanın:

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

## Eski (mevcut) projeye ekleme

1. Sunucu giriş dosyanızda `import src/tarif` ekleyin.
2. Tek bir `Tarif` örneği oluşturup mevcut route'larınızı ve istek/yanıt şemalarınızı tanımlayın.
3. `Server.serve` öncesinde `html = doc.ui_html("/openapi.json")` ve `spec_json = doc.to_json` satırlarını hazırlayın (tüm worker thread'lerde güvenle paylaşılır).
4. Mevcut request handler'ınıza `/docs` ve `/openapi.json` yollarını ekleyin.

Tarif mevcut handler kodlarınıza veya çalışma zamanı davranışınıza dokunmaz.

## Eksikleri bulmak

`doc.check` her eksik açıklama, eksik örnek, bilinmeyen tip ve kullanılmayan şema için bir satır döndürür. Satırları yazdırın veya hiç satır beklemeyen bir test ekleyin:

```crystal
assert_eq([] of String, doc.check)
```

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

## Atıflar

Tarif bağımsız, kişisel bir projedir ve [iyi](https://iyi.dev) diliyle yazılmıştır. iyi ile yazılmış, her biri kendi geliştiricisine ait iki projeye de göz atabilirsiniz:

- [kurt](https://iyikurt.com): MVC web çatısı
- [kilim](https://kilim.tuntii.com): arayüz kütüphanesi

Tarif bu projelerin parçası değildir.

## Lisans

MIT

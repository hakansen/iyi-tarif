# Tarif

`iyi` projeleri için OpenAPI 3.1 dokümantasyonu ve canlı test arayüzü.

`iyi`'nin bildirim odaklı yapısına uygun olarak handler gövdelerini okumaz; route ve tip tanımlarından doğrudan `openapi.json` üretir ve `/docs` altında tarayıcıdan test edilebilir bir arayüz sunar.

## Temel yaklaşım

- Az yazım: var olan route ve struct/class tanımlarını tekrar ettirmez.
- Gövdeden bağımsız: yalnızca deklarasyonlara bakar.
- Standart çıktı: doğrudan OpenAPI 3.1 JSON / YAML üretir.
- Tek satır kurulum: uygulamaya tek çağrıyla eklenir.

## Kullanım örneği

```crystal
require "tarif"

Tarif.mount(app, path: "/docs")

get "/users/:id",
  doc: "Kullanıcıyı getirir",
  params: {id: Int64},
  res: User,
  status: [200, 404] do |ctx|
  # handler gövdesi
end
```

Uygulama çalıştığında:

- `/openapi.json` — OpenAPI 3.1 şeması
- `/docs` — etkileşimli dokümantasyon ve test ekranı

## CLI

```sh
Tarif export --out openapi.json
Tarif export --format yaml --out openapi.yaml
Tarif check
```

## Dokümanlar

- [Mimari ve tasarım notları](docs/architecture.md)
- [Sözdizimi](docs/syntax.md)

## Durum

Tasarım ve ilk iskelet aşamasında. `iyi-web` ve `kurt` entegrasyonları üzerinde çalışılacak.

## Lisans

MIT

# Mimari

Tarif üç basit katmandan oluşur:

1. Metadata toplama
2. OpenAPI 3.1 üretimi
3. Dokümantasyon arayüzü ve CLI

## 1. Metadata toplama

Route tanımları ve tip bildirimleri doğrudan kaydedilir. Handler gövdeleri ayrıştırılmaz.

Toplanan temel bilgiler:

- HTTP metodu ve yol (`/users/:id`)
- Kısa açıklama (`doc`)
- Yol, sorgu ve başlık parametreleri (`params`, `query`, `headers`)
- İstek gövdesi tipi (`body`)
- Yanıt tipi ve durum kodları (`res`, `status`)
- Etiket / grup (`tag`)

`iyi-web` ve `kurt` için ayrı adaptörler yazılır. Çekirdek katman framework'ten bağımsız kalır.

## 2. OpenAPI 3.1 üretimi

Toplanan metadata, OpenAPI 3.1 şemasına dönüştürülür:

- `info` (başlık, sürüm, açıklama)
- `paths` (route kayıtları)
- `components.schemas` (struct/class bildirimlerinden tekil şemalar)

Çıktı JSON olarak `/openapi.json` adresinden sunulur. İstenirse CLI üzerinden `openapi.json` veya `openapi.yaml` dosyasına yazılır.

## 3. Dokümantasyon arayüzü

`/docs` adresi tek bir hafif HTML sayfası döner ve `/openapi.json` dosyasını okur. İstemci tarafında Swagger UI veya Scalar kullanılabilir. Varsayılan olarak dış bağımlılık olmadan gömülü tek dosya tercih edilir.

## Dizin yapısı (planlanan)

```text
iyi-tarif/
├── src/
│   ├── tarif.iyi
│   ├── spec.iyi
│   ├── schema.iyi
│   ├── exporter.iyi
│   └── adapters/
│       ├── iyi_web.iyi
│       └── kurt.iyi
├── docs/
│   ├── architecture.md
│   └── syntax.md
└── README.md
```

## Kısıtlar ve hedefler

- Handler koduna dokunulmaz, çalışma zamanında ekstra yük yaratılmaz.
- Şema üretimi deterministiktir; aynı kod her zaman aynı `openapi.json` çıktısını verir.
- Hatalı veya eksik bildirimler `Tarif check` ile erkenden yakalanır.

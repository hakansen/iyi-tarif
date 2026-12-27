# Sözdizimi

Tarif'in amacı kısa ve okunabilir kalmaktır. Ayrı bir konfigürasyon dosyası ya da uzun açıklama blokları gerektirmez.

## Temel kurulum

```crystal
Tarif.info(
  title: "Örnek API",
  version: "0.1.0"
)

Tarif.mount(app, path: "/docs")
```

## Route tanımı

```crystal
get "/users",
  doc: "Kullanıcıları listeler",
  query: {page: Int32, limit: Int32},
  res: Array(User) do |ctx|
  # ...
end

post "/users",
  doc: "Yeni kullanıcı oluşturur",
  body: CreateUserRequest,
  res: User,
  status: [201, 400] do |ctx|
  # ...
end
```

## Kısa kullanım

Yalnızca açıklama ve yanıt tipi yeterli olduğunda diğer alanlar yazılmaz:

```crystal
get "/health", doc: "Servis durumu", res: HealthStatus do |ctx|
  # ...
end
```

## CLI komutları

```sh
Tarif export
Tarif export --out api/openapi.json
Tarif export --format yaml --out api/openapi.yaml
Tarif check
```

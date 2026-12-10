# Güncel Vergiler · Türkiye Vergi ve Ekonomi Platformu

Türkçe vergi hesaplama araçları, güncel oranlar, 2027 tahmin merkezi, yıl karşılaştırmaları, vergi takvimi ve ekonomi haberleri sunan Next.js uygulaması.

> Hesaplamalar bilgilendirme amaçlıdır. Resmî kaynakla doğrulanmamış veriler sitede “Doğrulama bekliyor”, “Tahmin” veya “Eksik” etiketiyle gösterilir; eksik veri olan durumlarda hesaplayıcı sonuç üretmez.

## Teknoloji

Next.js 15 (App Router, SSR/ISR) · React 19 · TypeScript · Tailwind CSS · PostgreSQL + Prisma · Recharts · Zod · Vitest

## Hızlı başlangıç

```bash
npm install
cp .env.example .env        # değerleri doldurun
npx prisma db push          # tabloları oluşturur
npm run db:seed             # vergi verileri, tahminler, haberler, yönetici
npm run dev                 # http://localhost:3000
```

**Dağıtım:** Site paylaşımlı hostinge (guncelvergiler.com) statik olarak kurulur; her push'ta GitHub Actions `out/` klasörünü FTP ile yükler. Statik sürümde `/admin` ve `/api/*` çalışmaz (bkz. [docs/canliya-alma.md](docs/canliya-alma.md)).

Ayrıntılar: [docs/kurulum.md](docs/kurulum.md) · Canlıya alma: [docs/canliya-alma.md](docs/canliya-alma.md) · Günlük haberler: [docs/zamanlanmis-gorevler.md](docs/zamanlanmis-gorevler.md)

## Komutlar

| Komut | Açıklama |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` / `npm start` | Prisma istemcisi + üretim derlemesi / çalıştırma |
| `npm test` | Hesaplama modülü testleri (sınır değerler, yıllar, yuvarlama, istisnalar) |
| `npm run typecheck` | TypeScript kontrolü |
| `npm run db:push` / `npm run db:seed` | Şema ve tohum verisi |
| `npm run build:static` | Paylaşımlı hosting için statik site (`out/`, FTP ile yüklenir) |
| `npm run news:index` | `content/news/*.json` dosyalarından haber indeksini üretir |
| `npm run preview:build` | Tek dosyalık statik önizleme (`dist-preview/index.html`) |

## Mimari

```
src/
  app/                 Sayfalar (SSR), API rotaları, yönetim paneli (/admin)
  components/          Arayüz bileşenleri, hesaplayıcılar, sayfa görünümleri (views)
  lib/calc/            Saf hesaplama motorları (UI'dan bağımsız, test edilir)
  lib/                 Tipler, kayıt defteri (hesaplayıcı listesi + SEO), tahmin, yardımcılar
  data/params/         Yıl bazlı tohum vergi parametreleri (2024–2026) – durum ve kaynak bilgisiyle
  data/forecast-2027.json  Tahmin senaryoları
  server/              Prisma, kimlik doğrulama, rate limit, hata kaydı, veri erişimi
prisma/                Şema ve tohum betiği
content/news/          Depo üzerinden yayımlanan haberler (yedek yayın yolu)
tests/                 Vitest testleri
preview/               Statik önizleme derlemesi için yönlendirme köprüleri
```

**Veri kaynağı önceliği:** Veritabanında `isCurrent` olan `TaxRecord` sürümü → yoksa `src/data/params/<yıl>.json`. Vergi verileri kodun içine gömülü değildir; panelden yeni sürüm olarak güncellenir, eski sürümler silinmez.

**Veri durumları:** `kesin` (resmî kaynak), `dogrulama-bekliyor` (ikincil kaynak, resmî metinle karşılaştırılmalı), `tahmin`, `eksik` (hesaplayıcı sonuç vermez).

## Hesaplayıcılar

Maaş (kümülatif matrah, asgari ücret istisnası, işveren maliyeti, yıl karşılaştırma), gelir vergisi, MTV (beta), KDV, fatura KDV, emlak, kurumlar, serbest meslek, kira, değer artış, veraset ve intikal (beta), damga, ÖTV (beta), ÖİV (beta), tapu harcı, pasaport, ehliyet, IMEI, işveren maliyeti.

## Bilinen eksikler / doğrulanması gerekenler

- MTV: 2.000 cm³ üzeri satırlar ve II sayılı tarife (kamyonet, motosiklet vb.) henüz girilmedi; bu durumlarda hesaplayıcı sonuç vermez.
- MTV 2026 tablosu, veraset istisnaları, 2026 pasaport/ehliyet/çıkış harçları ikincil kaynaklardan alındı (“Doğrulama bekliyor”). Resmî Gazete metniyle karşılaştırılıp panelden “Kesin” yapılmalı.
- ÖTV hesaplayıcısı genel bir orana göre çalışır; (I)–(IV) sayılı listelerin matrah dilimleri girilmedi.
- 2027 tutarları tahmindir; Cumhurbaşkanı kararları ve yeni tarifeler yayımlanınca resmî değerlerle değiştirilmelidir.

## Güvenlik

- API anahtarları yalnızca sunucu ortam değişkenlerindedir; istemci paketine girmez.
- Yönetici oturumu HMAC imzalı, `httpOnly` + `sameSite=lax` (+ üretimde `secure`) çerezle tutulur; giriş denemeleri IP başına sınırlıdır.
- Tüm API girdileri Zod ile doğrulanır; haber HTML'i izinli etiket listesiyle temizlenir; rate limit uygulanır; hatalar `ErrorLog` tablosuna yazılır.
- Güvenlik başlıkları `next.config.mjs` içinde tanımlıdır.

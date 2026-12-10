# Günlük haberler: Claude Code zamanlanmış görevleri

Sitede cron, kuyruk veya arka plan işçisi **yoktur**. Haberler, Claude Code'un **Scheduled Tasks** özelliğiyle her gün iki kez hazırlanır:

| Görev | Çalışma (TSİ) | Haberin yayın saati |
|---|---|---|
| Güncel Vergiler – sabah ekonomi bülteni | 08:41 | 09:00 |
| Güncel Vergiler – akşam ekonomi bülteni | 17:41 | 18:00 |

Görevler, yoğun “tam saat” başlangıçlarındaki gecikmeyi önlemek için 19 dakika erken başlar; haberin yayın zamanı (`publishAt` / `publishedAt`) 09:00 ve 18:00 olarak ayarlanır, site bu saatten önce haberi göstermez.

## Görev talimatı
Talimatın tam metni: [docs/prompts/gunluk-haber.md](prompts/gunluk-haber.md) (`{SLOT}` = sabah/akşam, `{SAAT}` = 09:00/18:00). Özet:
1. Son 12 saatin gelişmelerini tara; her haber en az iki bağımsız kaynakla doğrulanır.
2. Doğrulanabilir haber yoksa hiçbir şey yayımlanmaz.
3. Özgün Türkçe metin, 2–5 site içi bağlantı, kaynak listesi.
4. Yayın: site canlıysa `POST /api/news`; değilse `content/news/*.json` + commit/push.
5. Başarı/hata raporu.

## Yayın modu (statik hosting)
Site statik olduğundan görev, haberi `content/news/<slug>.json` olarak yazar, `npm run news:index` çalıştırır ve dala push eder. GitHub Actions (`.github/workflows/deploy.yml`) statik siteyi derleyip FTP ile hosting'e yükler. Böylece haber otomatik yayına girer; ayrıca anahtar veya API gerekmez.

## API sözleşmesi – `POST /api/news` (yalnızca Node.js tam sürümünde)
- Kimlik: `Authorization: Bearer $NEWS_API_TOKEN` (yoksa 401).
- Sınır: saatte 10 istek.
- Doğrulama: başlık 20–160, özet 60–400, gövde ≥800 karakter; kategori listeden; en az 2 farklı alan adından https kaynak; 2–8 site içi bağlantı; son 36 saatte aynı başlık varsa 409.
- HTML izinli etiket listesiyle temizlenir.
- Yanıt: `{ ok, id, slug, status, url, internalLinks }`.

## Görevleri yönetme
Claude Code'da (web veya CLI) zamanlanmış görevler listesinden görevleri duraklatabilir, saatini değiştirebilir veya hemen çalıştırabilirsiniz. Yeniden oluşturmak için bu dosyadaki tabloyu ve talimat metnini kullanın (`CRON_TZ=Europe/Istanbul 41 8 * * *` ve `CRON_TZ=Europe/Istanbul 41 17 * * *`).

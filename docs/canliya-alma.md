# Canlıya alma — paylaşımlı hosting (guncelvergiler.com, FTP)

Site **statik** olarak derlenir (sunucu/veritabanı gerekmez) ve FTP ile hosting'e yüklenir. Her araç kendi gerçek adresiyle ayrı HTML olur; SEO korunur.

## Statik sürümde çalışmayanlar
Paylaşımlı hostingde sunucu olmadığı için şunlar **devre dışıdır**: yönetim paneli (`/admin`), haber/geri bildirim/veri API'leri (`/api/*`) ve canlı veritabanı. İçerik, repodaki JSON dosyalarından gelir. Kodu silinmedi; ileride Node.js + PostgreSQL destekli bir sunucuya geçilirse `npm run build && npm start` ile tam sürüm açılır.

## Otomatik yayın (önerilen) — GitHub Actions ile FTP
`.github/workflows/deploy.yml` her push'ta statik siteyi derleyip FTP ile yükler. Kurulum (GitHub → Settings → Secrets and variables → Actions):

**Secrets:**
- `FTP_SERVER` — ör. `ftp.guncelvergiler.com`
- `FTP_USERNAME` — FTP kullanıcı adı
- `FTP_PASSWORD` — FTP şifresi

**Variables (isteğe bağlı):**
- `SITE_URL` — varsayılan `https://guncelvergiler.com`
- `CONTACT_EMAIL` — geri bildirim e-posta adresi (form servisi yoksa “e-posta ile bildir” bağlantısı için)
- `FTP_SERVER_DIR` — dosyaların yükleneceği klasör. Varsayılan `public_html/guncelvergiler.com/` (FTP girişi ev dizinine düştüğü için). Farklıysa değiştirin.
- `FEEDBACK_ENDPOINT` — Formspree gibi bir form servisi URL'si (isteğe bağlı; yoksa e-posta bağlantısı kullanılır)

Ayarları girdikten sonra `Actions` sekmesinden iş akışını `Run workflow` ile elle de çalıştırabilirsiniz.

## Elle yayın (Actions kullanmadan)
```bash
npm ci
NEXT_PUBLIC_SITE_URL=https://guncelvergiler.com npm run build:static
# out/ klasörünün içeriğini FTP ile public_html'e yükleyin (.htaccess dahil)
```
`out/.htaccess` güvenlik başlıklarını, dizin indeksini ve 404 sayfasını ayarlar.

## Kontrol listesi
- [ ] Secrets girildi, bir kez `Run workflow` çalıştırıldı, site açıldı
- [ ] `https://guncelvergiler.com/maas-hesaplama/` ve `/sitemap.xml` doğru görünüyor
- [ ] Google Search Console'a `https://guncelvergiler.com/sitemap.xml` gönderildi
- [ ] “Doğrulama bekliyor” etiketli veriler resmî kaynakla kontrol edildi (bkz. README)

## Alternatif — tam sürüm (Node.js + PostgreSQL)
Hosting Node.js ve PostgreSQL destekliyorsa (panel, API ve veritabanı dahil tam sürüm):
```bash
npm ci && npm run build
npx prisma db push && npm run db:seed
NODE_ENV=production npm start   # 3000 portu; önüne Nginx/Caddy ile HTTPS
```
Gerekli ortam değişkenleri `.env.example` içinde. Bu modda `/admin` ve `/api/*` çalışır.

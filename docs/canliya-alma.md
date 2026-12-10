# Canlıya alma

## Seçenek A – Vercel + yönetilen PostgreSQL (önerilen)
1. Neon / Supabase / Railway üzerinde PostgreSQL oluşturun, bağlantı dizesini alın.
2. Depoyu Vercel'e bağlayın. Ortam değişkenleri: `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `NEWS_API_TOKEN`, `DATA_API_TOKEN`, `NEWS_AUTO_PUBLISH`.
3. Derleme komutu `npm run build` (Prisma istemcisini de üretir).
4. İlk dağıtımdan sonra yerelden bir kez: `DATABASE_URL=... npx prisma db push && DATABASE_URL=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed`
5. Alan adını bağlayın, `NEXT_PUBLIC_SITE_URL` değerini güncelleyin, Google Search Console'a `/sitemap.xml` gönderin.

> Rate limit bellekte tutulur; birden çok sunucu örneğinde örnek başına uygulanır. Yüksek trafikte Redis/Upstash tabanlı sınırlayıcıyla değiştirin (`src/server/rate-limit.ts`).

## Seçenek B – Kendi sunucunuz (Node + PostgreSQL)
```bash
npm ci && npm run build
npx prisma db push && npm run db:seed
NODE_ENV=production npm start   # 3000 portu; önüne Nginx/Caddy ile HTTPS koyun
```
`pm2` veya systemd ile süreç yönetimi önerilir. Yönetici çerezi üretimde yalnızca HTTPS üzerinden gönderilir.

## Kontrol listesi
- [ ] `GET /api/health` → `{"ok":true,"database":"ok"}`
- [ ] `/robots.txt`, `/sitemap.xml` doğru alan adını gösteriyor
- [ ] Panelden “Doğrulama bekliyor” verileri resmî kaynakla kontrol edildi
- [ ] `NEWS_API_TOKEN` Claude Code ortamına ağ gizli anahtarı olarak eklendi ve site alan adı ağ izin listesinde

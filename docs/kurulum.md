# Kurulum

## Gereksinimler
- Node.js 20.11+ (22 önerilir), npm
- PostgreSQL 14+ (isteğe bağlı; yoksa site tohum verileriyle salt-okunur çalışır)

## Adımlar
1. `npm install`
2. `cp .env.example .env` ve değerleri doldurun (`SESSION_SECRET` için `openssl rand -base64 48`).
3. Veritabanı oluşturun, örneğin:
   ```bash
   createdb mizan
   # .env → DATABASE_URL=postgresql://kullanici:sifre@localhost:5432/mizan
   ```
4. `npx prisma db push` – tabloları oluşturur.
5. `npm run db:seed` – 2024–2026 vergi parametrelerini (sürüm 1), 2027 tahmin yapılandırmasını, `content/news` haberlerini ve `ADMIN_EMAIL`/`ADMIN_PASSWORD` ile yönetici hesabını yükler. Tekrar çalıştırmak mevcut kayıtları değiştirmez.
6. `npm run dev` → http://localhost:3000 · Yönetim: http://localhost:3000/admin

## Testler
`npm test` hesaplama motorlarını resmî örnek tutarlarla sınar (ör. 2026 asgari ücret net 28.075,50 TL, 2026 ücret tarifesi 5,3 milyon TL → 1.697.500 TL, MTV dilim sınırları).

## Vergi verisini güncelleme
- Panel → **Vergi verileri** → kalemi açın → JSON değeri, durum ve resmî kaynak bilgisini girin → “Yeni sürüm olarak kaydet”. Önceki sürüm arşivde kalır.
- Otomasyonla gelen öneriler (`POST /api/pending-changes`, `DATA_API_TOKEN`) **Onay bekleyenler** sayfasına düşer; onaylanmadan kullanılmaz.
- Yeni bir yılın tohum dosyası için `src/data/params/2026.json` yapısını örnek alın ve `src/lib/params.ts` içine ekleyin.

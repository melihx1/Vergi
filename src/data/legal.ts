import { SITE } from "@/lib/site";

// Yasal/kurumsal sayfaların içerikleri. Hem Next sayfaları hem statik önizleme bunları kullanır.
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@melihcan.net";

export type LegalDoc = { slug: string; path: string; title: string; crumbLabel: string; metaTitle: string; metaDescription: string; html: string };

export const LEGAL_DOCS: Record<"hakkimizda" | "gizlilik" | "cerez" | "kvkk", LegalDoc> = {
  hakkimizda: {
    slug: "hakkimizda", path: "/hakkimizda", title: `${SITE.name} hakkında`, crumbLabel: "Hakkımızda",
    metaTitle: "Hakkımızda", metaDescription: `${SITE.name} nedir, hangi kaynakları kullanır ve amacı nedir?`,
    html: `
<p><strong>${SITE.name}</strong>, Türkiye'de vergi ve ekonomiyi anlaşılır kılmak için kurulmuş bağımsız bir bilgi platformudur. Ücretsiz hesaplama araçları, güncel vergi oranları, gelecek yıla ilişkin tahminler ve kaynaklı ekonomi haberleri sunar.</p>
<h2>Amacımız</h2>
<p>Vatandaşların ve işletmelerin vergi yükümlülüklerini doğru, hızlı ve ücretsiz biçimde hesaplayabilmesini sağlamak; mevzuattaki değişiklikleri sade bir dille aktarmak.</p>
<h2>Kaynaklarımız</h2>
<p>Verilerimizi başta Gelir İdaresi Başkanlığı (GİB), Resmî Gazete, Hazine ve Maliye Bakanlığı, TÜİK ve TCMB olmak üzere resmî kaynaklardan derleriz. Resmî metinle doğrulanmamış veriler sitede "Doğrulama bekliyor", "Tahmin" veya "Eksik" etiketiyle açıkça gösterilir; eksik veride araç sonuç üretmez.</p>
<h2>Bağımsızlık ve sorumluluk</h2>
<p>Sunulan sonuçlar bilgilendirme amaçlıdır; resmî vergi tahakkuku veya mali müşavirlik hizmeti yerine geçmez. Kesin işlemlerden önce resmî kaynaklardan veya bir mali müşavirden teyit almanızı öneririz.</p>
<h2>İletişim</h2>
<p>Görüş, düzeltme ve iş birliği için: <strong>${email}</strong></p>`,
  },
  gizlilik: {
    slug: "gizlilik-politikasi", path: "/gizlilik-politikasi", title: "Gizlilik Politikası", crumbLabel: "Gizlilik Politikası",
    metaTitle: "Gizlilik Politikası", metaDescription: `${SITE.name} hangi verileri işler, hangilerini işlemez? Çerezler ve üçüncü taraf hizmetler.`,
    html: `
<p>Bu politika, <strong>${SITE.name}</strong> (${SITE.url}) sitesini ziyaret ettiğinizde hangi verilerin işlendiğini açıklar. Son güncelleme: 10 Aralık 2026.</p>
<h2>Hesaplamalar cihazınızda yapılır</h2>
<p>Tüm vergi hesaplamaları tarayıcınızda çalışır. Girdiğiniz tutarlar (maaş, araç değeri vb.) <strong>sunucularımıza gönderilmez</strong> ve tarafımızca saklanmaz.</p>
<h2>Cihazınızda saklananlar</h2>
<ul>
<li><strong>Hesaplama geçmişi:</strong> "Kaydet" dediğinizde yalnızca kendi tarayıcınızın yerel deposunda (localStorage) tutulur; dilediğinizde silebilirsiniz.</li>
<li><strong>Tema tercihi:</strong> Açık/koyu tema seçiminiz yerel olarak saklanır.</li>
</ul>
<h2>Ziyaretçi sayacı</h2>
<p>Siteyi kaç kişinin ziyaret ettiğini görmek için, birinci taraf bir çerez (<code>gv_day</code>) kullanan basit bir sayaç çalıştırırız. Bu sayaç yalnızca günlük ve toplam ziyaret <em>sayısını</em> tutar; kimliğinizi belirleyen bir veri saklamaz. Ayrıntı için <a href="/cerez-politikasi">Çerez Politikası</a>.</p>
<h2>Sunucu kayıtları</h2>
<p>Barındırma sağlayıcımız, güvenlik ve teknik amaçlarla standart erişim kayıtları (IP adresi, tarayıcı türü, erişim zamanı) tutabilir.</p>
<h2>Reklamlar (etkinleştirildiğinde)</h2>
<p>İleride sitede Google AdSense reklamları yayımlanırsa, Google ve iş ortakları ilgi alanına dayalı reklam için çerez kullanabilir. Bu çerezleri <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer nofollow">Google Reklam Ayarları</a>'ndan yönetebilirsiniz. Reklamlar yalnızca gerekli yapılandırma tamamlandığında görünür.</p>
<h2>Haklarınız ve iletişim</h2>
<p>6698 sayılı KVKK kapsamındaki haklarınız için <a href="/kvkk">KVKK Aydınlatma Metni</a>'ne bakın. Sorularınız için: <strong>${email}</strong></p>`,
  },
  cerez: {
    slug: "cerez-politikasi", path: "/cerez-politikasi", title: "Çerez Politikası", crumbLabel: "Çerez Politikası",
    metaTitle: "Çerez Politikası", metaDescription: `${SITE.name} hangi çerezleri kullanır ve nasıl yönetebilirsiniz?`,
    html: `
<p>Bu politika, <strong>${SITE.name}</strong> sitesinin kullandığı çerezleri ve benzer teknolojileri açıklar. Son güncelleme: 10 Aralık 2026.</p>
<h2>Kullandığımız çerez ve yerel kayıtlar</h2>
<table>
<thead><tr><th>Ad</th><th>Tür</th><th>Amaç</th><th>Süre</th></tr></thead>
<tbody>
<tr><td><code>gv_day</code></td><td>Birinci taraf çerez (işlevsel)</td><td>Ziyaretçi sayacında aynı ziyaretçiyi gün içinde bir kez saymak</td><td>1 gün</td></tr>
<tr><td><code>tema</code></td><td>localStorage</td><td>Açık/koyu tema tercihini hatırlamak</td><td>Siz silene kadar</td></tr>
<tr><td><code>hesaplama-gecmisi</code></td><td>localStorage</td><td>Kaydettiğiniz hesaplamaları yalnızca cihazınızda tutmak</td><td>Siz silene kadar</td></tr>
</tbody>
</table>
<h2>Üçüncü taraf çerezleri (reklamlar etkinleştirildiğinde)</h2>
<p>Sitede Google AdSense reklamları yayımlandığında, Google ve iş ortakları reklamları kişiselleştirmek ve ölçmek için çerez (ör. DoubleClick) kullanabilir. Bu reklamlar yalnızca reklam yapılandırması tamamlandığında görünür; o zamana kadar üçüncü taraf reklam çerezi yüklenmez.</p>
<h2>Çerezleri yönetmek</h2>
<ul>
<li>Tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz. İşlevsel çerezleri engellerseniz ziyaret sayacı çalışmayabilir; site hesaplamaları yine de çalışır.</li>
<li>localStorage kayıtlarını tarayıcınızın "site verilerini temizle" seçeneğiyle silebilirsiniz.</li>
<li>Reklam çerezleri için <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer nofollow">Google Reklam Ayarları</a> ve <a href="https://www.youronlinechoices.eu/" target="_blank" rel="noopener noreferrer nofollow">Your Online Choices</a>.</li>
</ul>
<p>Ayrıca bkz. <a href="/gizlilik-politikasi">Gizlilik Politikası</a> ve <a href="/kvkk">KVKK Aydınlatma Metni</a>.</p>`,
  },
  kvkk: {
    slug: "kvkk", path: "/kvkk", title: "KVKK Aydınlatma Metni", crumbLabel: "KVKK",
    metaTitle: "KVKK Aydınlatma Metni", metaDescription: "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında aydınlatma metni.",
    html: `
<p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında <strong>${SITE.name}</strong> (${SITE.url}) ziyaretçilerini aydınlatmak için hazırlanmıştır. Son güncelleme: 10 Aralık 2026.</p>
<p><em>Not: Veri sorumlusunun unvan, adres ve iletişim bilgilerini aşağıdaki alanlara kendi işletmenize göre doldurunuz.</em></p>
<h2>1. Veri sorumlusu</h2>
<p><strong>{VERİ SORUMLUSU / İŞLETME ADI}</strong> — Adres: {ADRES} — E-posta: <strong>${email}</strong></p>
<h2>2. İşlenen kişisel veriler</h2>
<p>Sitemizde hesaplamalar tarayıcınızda yapıldığından girdiğiniz tutarlar tarafımızca işlenmez. İşlenebilecek sınırlı veriler:</p>
<ul>
<li><strong>İşlem güvenliği verileri:</strong> Barındırma sağlayıcısının tuttuğu erişim kayıtları (IP adresi, tarayıcı bilgisi, erişim zamanı).</li>
<li><strong>Çerez verileri:</strong> Ziyaret sayacı için birinci taraf çerez; reklamlar etkinleştirilirse Google reklam çerezleri (bkz. <a href="/cerez-politikasi">Çerez Politikası</a>).</li>
<li><strong>İletişime geçerseniz:</strong> Bize e-posta ile ilettiğiniz ad ve iletişim bilgileri.</li>
</ul>
<h2>3. İşleme amaçları</h2>
<p>Hizmetin sunulması ve güvenliğinin sağlanması, ziyaret istatistiklerinin ölçülmesi, talep ve şikâyetlerin yanıtlanması, yasal yükümlülüklerin yerine getirilmesi.</p>
<h2>4. Hukuki sebep</h2>
<p>KVKK md. 5/2 uyarınca meşru menfaat ve hukuki yükümlülük; açık rıza gerektiren hâllerde (ör. kişiselleştirilmiş reklam çerezleri) rızanıza dayanılır.</p>
<h2>5. Aktarım</h2>
<p>Veriler, hizmetin işletilmesi için barındırma sağlayıcısı ve (etkinse) Google reklam hizmetleri gibi tedarikçilerle paylaşılabilir. Yurt dışına aktarım, bu hizmetlerin sunucularının konumuna göre KVKK md. 9 çerçevesinde gerçekleşebilir.</p>
<h2>6. Haklarınız (KVKK md. 11)</h2>
<p>Kişisel verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, işlemenin kısıtlanması ve itiraz haklarına sahipsiniz. Başvurularınızı <strong>${email}</strong> adresine iletebilirsiniz.</p>`,
  },
};

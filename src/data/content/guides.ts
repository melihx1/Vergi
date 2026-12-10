export type RateWidget = "gelir" | "kurumlar" | "kdv" | "mtv" | "emlak" | "harc" | "damga" | "veraset" | "oiv" | "otv";

export interface TaxGuide {
  slug: string;
  title: string;
  category: string;
  summary: string;
  rateWidget: RateWidget;
  calculators: string[];
  updatedAt: string;
  legalBasis: { title: string; url: string }[];
  sections: { id: string; title: string; html: string }[];
  payment: string;
}

export const GUIDES: TaxGuide[] = [
  {
    slug: "gelir-vergisi", title: "Gelir Vergisi", category: "Gelir vergileri", rateWidget: "gelir",
    summary: "Gerçek kişilerin bir takvim yılında elde ettiği kazanç ve iratların safi tutarı üzerinden alınan, %15–%40 arası artan oranlı vergi.",
    calculators: ["gelir-vergisi-hesaplama-2027", "maas-hesaplama-2027", "kira-geliri-vergisi-hesaplama-2027", "serbest-meslek-vergisi-hesaplama-2027", "deger-artis-kazanci-hesaplama-2027"],
    updatedAt: "2026-12-10",
    legalBasis: [{ title: "193 sayılı Gelir Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=193&MevzuatTur=1&MevzuatTertip=4" }],
    payment: "Yıllık beyanname 1–31 Mart arasında verilir; vergi Mart ve Temmuz aylarında iki eşit taksitte ödenir. Ücretlerde vergi işveren tarafından her ay kesilir (muhtasar beyanname, ayın 26'sı).",
    sections: [
      { id: "tanim", title: "Gelir vergisi nedir?", html: "<p>Gelir vergisi, gerçek kişilerin elde ettiği yedi unsurdan oluşan gelir üzerinden alınır: ticari kazanç, zirai kazanç, ücret, serbest meslek kazancı, gayrimenkul sermaye iratları (kira), menkul sermaye iratları ve diğer kazanç ve iratlar (değer artış kazancı gibi).</p>" },
      { id: "kapsam", title: "Kimleri kapsar?", html: "<p>Türkiye'de yerleşik kişiler dünya genelindeki gelirleri üzerinden (tam mükellefiyet), yerleşik olmayanlar ise yalnızca Türkiye'de elde ettikleri gelirler üzerinden (dar mükellefiyet) vergilendirilir.</p>" },
      { id: "hesaplama", title: "Nasıl hesaplanır?", html: "<p>Gelirden indirilecek giderler ve istisnalar düşülerek matrah bulunur. Matrah GVK 103. maddedeki artan oranlı tarifeye uygulanır: her dilime düşen tutar kendi oranıyla vergilendirilir. Ücret gelirlerinde üçüncü dilim sınırı diğer gelirlerden yüksektir.</p>" },
      { id: "istisna", title: "İstisna ve muafiyetler", html: "<ul><li>Asgari ücrete isabet eden gelir vergisi istisnası</li><li>Konut kira geliri istisnası (şartlı)</li><li>Yemek ve yol bedeli istisnaları</li><li>Menkul kıymet değer artışlarında yıllık istisna</li><li>Esnaf muaflığı ve genç girişimci istisnası</li></ul>" },
    ],
  },
  {
    slug: "kurumlar-vergisi", title: "Kurumlar Vergisi", category: "Kurumlar vergisi", rateWidget: "kurumlar",
    summary: "Sermaye şirketleri, kooperatifler ve iktisadi kamu kuruluşlarının kazançları üzerinden alınan vergi.",
    calculators: ["kurumlar-vergisi-hesaplama-2027", "isveren-maliyeti-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "5520 sayılı Kurumlar Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=5520&MevzuatTur=1&MevzuatTertip=5" }],
    payment: "Beyanname hesap döneminin kapandığı ayı izleyen dördüncü ayın 1–30'u arasında (takvim yılı için Nisan) verilir ve aynı ay içinde ödenir. Yıl içinde üç dönem geçici vergi ödenir.",
    sections: [
      { id: "tanim", title: "Kurumlar vergisi nedir?", html: "<p>Kurum kazancı, gelir vergisindeki ticari kazanç hükümlerine göre belirlenir. Ticari bilanço kârına kanunen kabul edilmeyen giderler eklenir; istisnalar, indirimler ve geçmiş yıl zararları düşülerek matraha ulaşılır.</p>" },
      { id: "asgari", title: "Yurt içi asgari kurumlar vergisi", html: "<p>2025 hesap döneminden itibaren hesaplanan kurumlar vergisi, indirim ve istisnalar düşülmeden önceki kurum kazancının %10'undan az olamaz. Bazı istisnalar (ör. yatırım teşvikleri, iştirak kazançları) asgari vergi matrahından da düşülebilir.</p>" },
    ],
  },
  {
    slug: "katma-deger-vergisi", title: "Katma Değer Vergisi (KDV)", category: "Tüketim vergileri", rateWidget: "kdv",
    summary: "Mal teslimi ve hizmet ifası üzerinden her aşamada alınan, nihai tüketicinin yüklendiği genel tüketim vergisi.",
    calculators: ["kdv-hesaplama-2027", "fatura-kdv-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "3065 sayılı Katma Değer Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=3065&MevzuatTur=1&MevzuatTertip=5" }],
    payment: "KDV beyannamesi izleyen ayın 28'i akşamına kadar verilir ve aynı gün ödenir.",
    sections: [
      { id: "tanim", title: "KDV nasıl işler?", html: "<p>Mükellef, sattığı mal ve hizmetler için hesapladığı KDV'den, alışlarında ödediği KDV'yi indirir ve aradaki farkı öder. Böylece vergi yükü zincirin sonunda nihai tüketiciye geçer.</p>" },
      { id: "oranlar", title: "Oran yapısı", html: "<p>Genel oran %20'dir. (I) sayılı listedeki mal ve hizmetlere %1, (II) sayılı listedekilere %10 uygulanır. Oranlar Cumhurbaşkanı kararıyla değiştirilebilir.</p>" },
    ],
  },
  {
    slug: "motorlu-tasitlar-vergisi", title: "Motorlu Taşıtlar Vergisi (MTV)", category: "Motorlu taşıt vergileri", rateWidget: "mtv",
    summary: "Trafik siciline kayıtlı motorlu taşıtlar için her yıl, aracın türü, yaşı, motor hacmi ve değerine göre alınan maktu vergi.",
    calculators: ["mtv-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "197 sayılı Motorlu Taşıtlar Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=197&MevzuatTur=1&MevzuatTertip=4" }],
    payment: "Ocak ve Temmuz aylarında iki eşit taksitle ödenir. Yıl içinde tescil edilen araçlarda vergi kalan aylar için kıst esasına göre hesaplanır.",
    sections: [
      { id: "tarife", title: "Tarifeler", html: "<p>(I) sayılı tarife otomobil, kaptıkaçtı ve arazi taşıtlarını; (II) sayılı tarife motosiklet, minibüs, panelvan, otobüs, kamyonet ve kamyonları kapsar. Tutarlar her yıl yeniden değerleme oranında artırılır; Cumhurbaşkanı farklı oran belirleyebilir. 2026'da %25,49 yerine %18,95 uygulandı.</p>" },
      { id: "elektrik", title: "Elektrikli araçlar", html: "<p>Elektrikli otomobillerde motor gücüne (kW) göre belirlenen satırdaki tutarın %25'i alınır.</p>" },
      { id: "muafiyet", title: "Muafiyetler", html: "<p>Engelliler adına kayıtlı belirli taşıtlar, diplomatik araçlar ve kamu kurumlarına ait araçlar muaftır.</p>" },
    ],
  },
  {
    slug: "emlak-vergisi", title: "Emlak Vergisi", category: "Gayrimenkul vergileri", rateWidget: "emlak",
    summary: "Türkiye sınırları içindeki bina, arsa ve araziler için belediyelerce vergi değeri üzerinden alınan yıllık vergi.",
    calculators: ["emlak-vergisi-hesaplama-2027", "tapu-harci-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "1319 sayılı Emlak Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=1319&MevzuatTur=1&MevzuatTertip=4" }],
    payment: "Birinci taksit Mart–Mayıs, ikinci taksit Kasım ayı sonuna kadar ödenir.",
    sections: [
      { id: "deger", title: "Vergi değeri", html: "<p>Vergi değeri; arsa ve arazilerde takdir komisyonlarınca belirlenen birim değerlere, binalarda ise Bakanlıkça ilan edilen inşaat maliyet bedellerine göre bulunur. Genel beyan dönemi dışındaki yıllarda vergi değerleri yeniden değerleme oranının yarısı kadar artırılır.</p>" },
      { id: "muafiyet", title: "Muafiyetler", html: "<p>Brüt 200 m²'yi aşmayan tek konutu bulunan emekliler, engelliler, gaziler, şehit yakınları ve kayıtlı geliri olmayanlar konutları için sıfır oranla vergilendirilir. Yeni yapılan binalar inşaatın sona erdiği yılı izleyen yıldan itibaren vergilendirilir.</p>" },
    ],
  },
  {
    slug: "harclar", title: "Harçlar", category: "Harçlar", rateWidget: "harc",
    summary: "Pasaport, sürücü belgesi, tapu, IMEI kaydı ve yargı işlemleri gibi kamu hizmetleri karşılığında alınan mali yükümlülükler.",
    calculators: ["pasaport-harci-hesaplama-2027", "ehliyet-harci-hesaplama-2027", "telefon-imei-kayit-harci-2027", "tapu-harci-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "492 sayılı Harçlar Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=492&MevzuatTur=1&MevzuatTertip=4" }],
    payment: "Harçlar işlem yapılmadan önce vergi dairesine, bankalara veya dijital vergi dairesi üzerinden ödenir.",
    sections: [
      { id: "artis", title: "Harçlar nasıl artar?", html: "<p>Maktu harç tutarları her yıl başında yeniden değerleme oranında artar. Cumhurbaşkanı, bu oranı sıfıra kadar indirebilir veya tutarları yeniden belirleyebilir. 2027 için ilan edilen yeniden değerleme oranı %27,83'tür.</p>" },
    ],
  },
  {
    slug: "damga-vergisi", title: "Damga Vergisi", category: "Damga vergisi", rateWidget: "damga",
    summary: "Sözleşme, bordro, makbuz gibi kâğıtlar üzerinden nispi veya maktu olarak alınan vergi.",
    calculators: ["damga-vergisi-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "488 sayılı Damga Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=488&MevzuatTur=1&MevzuatTertip=4" }],
    payment: "Sürekli mükelleflerde muhtasar beyanname ile, diğerlerinde makbuz karşılığı ödenir.",
    sections: [{ id: "tanim", title: "Hangi kâğıtlar vergilendirilir?", html: "<p>Kanuna ekli (1) sayılı tabloda sayılan kâğıtlar damga vergisine tabidir. Belirli parayı ihtiva eden kâğıtlarda vergi nispi, diğerlerinde maktu olarak alınır. Belge başına azami tutar her yıl güncellenir.</p>" }],
  },
  {
    slug: "veraset-ve-intikal-vergisi", title: "Veraset ve İntikal Vergisi", category: "Veraset ve intikal vergisi", rateWidget: "veraset",
    summary: "Miras yoluyla veya bağış gibi karşılıksız olarak bir kişiden diğerine geçen mallar üzerinden alınan vergi.",
    calculators: ["veraset-intikal-vergisi-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "7338 sayılı Veraset ve İntikal Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=7338&MevzuatTur=1&MevzuatTertip=3" }],
    payment: "Vergi, tahakkuk ettiği yıldan başlayarak üç yılda ve her yıl Mayıs ve Kasım aylarında olmak üzere altı eşit taksitte ödenir.",
    sections: [{ id: "tanim", title: "Nasıl hesaplanır?", html: "<p>Her mirasçının payından yakınlığa göre istisna düşülür; kalan matraha veraset (%1–%10) veya ivazsız intikal (%10–%30) tarifesi uygulanır.</p>" }],
  },
  {
    slug: "ozel-iletisim-vergisi", title: "Özel İletişim Vergisi", category: "Özel iletişim vergisi", rateWidget: "oiv",
    summary: "Elektronik haberleşme hizmetleri ve abonelik sözleşmeleri üzerinden alınan tüketim vergisi.",
    calculators: ["ozel-iletisim-vergisi-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "6802 sayılı Gider Vergileri Kanunu md. 39", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6802&MevzuatTur=1&MevzuatTertip=3" }],
    payment: "Hizmet sağlayıcılar tarafından tahsil edilip beyan edilir.",
    sections: [{ id: "tanim", title: "ÖİV nedir?", html: "<p>Mobil hat, sabit hat, internet ve uydu hizmetleri gibi hizmetlerin bedeli üzerinden alınır ve faturada ayrıca gösterilir. Oranlar hizmet türüne göre farklılaşabilir; veri setimizde genel oran doğrulama bekliyor olarak işaretlidir.</p>" }],
  },
  {
    slug: "ozel-tuketim-vergisi", title: "Özel Tüketim Vergisi (ÖTV)", category: "Tüketim vergileri", rateWidget: "otv",
    summary: "Akaryakıt, taşıt, tütün, alkollü içki ve bazı lüks tüketim mallarında bir kez alınan tüketim vergisi.",
    calculators: ["otv-hesaplama-2027", "mtv-hesaplama-2027"], updatedAt: "2026-12-10",
    legalBasis: [{ title: "4760 sayılı Özel Tüketim Vergisi Kanunu", url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=4760&MevzuatTur=1&MevzuatTertip=4" }],
    payment: "ÖTV mükellefleri (imalatçı, ithalatçı) tarafından beyan edilir; tüketici fiyatın içinde öder.",
    sections: [{ id: "listeler", title: "ÖTV listeleri", html: "<p>(I) sayılı liste akaryakıt ürünlerini (maktu), (II) sayılı liste taşıtları (nispi), (III) sayılı liste tütün ve alkollü içkileri, (IV) sayılı liste diğer lüks tüketim mallarını kapsar.</p>" }],
  },
];

export const guideBySlug = (s: string) => GUIDES.find((g) => g.slug === s);

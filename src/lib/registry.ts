/**
 * Hesaplama araçları kaydı: URL, SEO başlıkları, açıklama metinleri ve SSS.
 * Metinlerdeki iç bağlantılar kök göreli ("/maas-hesaplama") yazılır.
 */
export type CalcCategory = "gelir" | "isletme" | "tasit" | "gayrimenkul" | "harc" | "tuketim";
export type CalcStatus = "aktif" | "beta";

export interface CalculatorMeta {
  slug: string;
  name: string;
  short: string;
  category: CalcCategory;
  icon: string;
  status: CalcStatus;
  popular?: boolean;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  guide?: string;
  body: string;
  faq: { q: string; a: string }[];
}

export const CATEGORY_LABEL: Record<CalcCategory, string> = {
  gelir: "Gelir ve maaş",
  isletme: "İşletme vergileri",
  tasit: "Taşıt vergileri",
  gayrimenkul: "Gayrimenkul",
  harc: "Harçlar",
  tuketim: "Tüketim vergileri",
};

export const CALCULATORS: CalculatorMeta[] = [
  {
    slug: "maas-hesaplama-2027", name: "Maaş Hesaplama", short: "Brütten nete, netten brüte; 12 aylık bordro", category: "gelir", icon: "Wallet", status: "aktif", popular: true,
    seoTitle: "Maaş Hesaplama 2026-2027 – Brütten Nete ve Netten Brüte Maaş",
    seoDescription: "2026 brüt maaşınızdan net maaşınızı, gelir vergisi, SGK, işsizlik primi, damga vergisi ve asgari ücret istisnasıyla ay ay hesaplayın. 2027 tahminiyle karşılaştırın.",
    keywords: ["maaş hesaplama", "brütten nete", "netten brüte", "net maaş hesaplama 2026"], guide: "gelir-vergisi",
    body: `<h2>Brüt maaştan net maaş nasıl hesaplanır?</h2>
<p>Net maaş, brüt ücretten sırasıyla <strong>SGK işçi primi (%14)</strong>, <strong>işsizlik sigortası işçi primi (%1)</strong>, <strong>gelir vergisi</strong> ve <strong>damga vergisi (binde 7,59)</strong> düşülerek bulunur. Gelir vergisi matrahı, brüt ücretten SGK ve işsizlik primleri çıkarıldıktan sonra kalan tutardır.</p>
<h3>Kümülatif matrah neden önemli?</h3>
<p>Gelir vergisi her ay yalnızca o ayın ücretine değil, yıl başından itibaren biriken <strong>kümülatif matraha</strong> göre hesaplanır. Kümülatif matrah bir dilim sınırını aştığında o aydan itibaren daha yüksek oran uygulanır. Bu nedenle aynı brüt ücretle yılın son aylarında eline geçen net maaş genellikle düşer. Hesaplayıcımız 12 ayı tek tek hesaplayarak bu etkiyi gösterir.</p>
<h3>Asgari ücret istisnası</h3>
<p>7349 sayılı Kanun ile asgari ücrete isabet eden gelir vergisi ve damga vergisi istisna edilmiştir. Asgari ücretin üzerindeki ücretlerde de istisna uygulanır: her ay, asgari ücretin kümülatif matrahına isabet eden vergi kadar tutar hesaplanan vergiden düşülür. Ayrıntılar için <a href="/vergi-rehberi/gelir-vergisi">gelir vergisi rehberine</a> göz atabilirsiniz.</p>
<h3>İşveren maliyeti</h3>
<p>İşveren, brüt ücrete ek olarak SGK işveren hissesi ve %2 işsizlik sigortası işveren primi öder. Hazine destekli prim indiriminden yararlanılıp yararlanılmamasına göre toplam maliyeti <a href="/isveren-maliyeti-hesaplama-2027">işveren maliyeti hesaplama</a> aracıyla ayrıca görebilirsiniz.</p>`,
    faq: [
      { q: "100 bin TL brüt maaşın neti ne kadar?", a: "2026 parametreleriyle 100.000 TL brüt ücretin Ocak ayı neti yaklaşık 75.953 TL'dir. Kümülatif matrah Mart ayında %20 dilimine geçtiği için yıl içinde net ücret azalır." },
      { q: "Asgari ücretli gelir vergisi öder mi?", a: "Hayır. Asgari ücrete isabet eden gelir vergisi ve damga vergisi istisnadır; asgari ücretli yalnızca SGK ve işsizlik primi kesintisine tabidir." },
      { q: "SGK tavanı nedir?", a: "Prime esas kazancın üst sınırıdır. Tavanı aşan ücret kısmından SGK ve işsizlik primi kesilmez, ancak gelir vergisi alınır." },
    ],
  },
  {
    slug: "gelir-vergisi-hesaplama-2027", name: "Gelir Vergisi Hesaplama", short: "Dilim dilim yıllık gelir vergisi, efektif ve marjinal oran", category: "gelir", icon: "Landmark", status: "aktif", popular: true,
    seoTitle: "Gelir Vergisi Hesaplama 2026-2027 – Vergi Dilimleri ve Oranları",
    seoDescription: "Yıllık veya aylık gelirinizin 2026 gelir vergisini ücret ve ücret dışı tarifeye göre dilim dilim hesaplayın; efektif ve marjinal vergi oranınızı görün.",
    keywords: ["gelir vergisi hesaplama", "vergi dilimleri 2026", "gelir vergisi oranları"], guide: "gelir-vergisi",
    body: `<h2>Gelir vergisi artan oranlıdır</h2>
<p>Türkiye'de gelir vergisi %15'ten %40'a kadar beş dilimli, <strong>artan oranlı</strong> bir tarifeyle hesaplanır. Gelirin tamamı en yüksek orana göre vergilendirilmez; her dilime düşen kısım yalnızca o dilimin oranıyla vergilendirilir. Bu yüzden efektif (ortalama) oranınız her zaman marjinal oranınızdan düşüktür.</p>
<h3>Ücret ve ücret dışı tarife farkı</h3>
<p>2023'ten itibaren ücret gelirleri için üçüncü dilim sınırı diğer gelirlere göre daha yüksektir. 2026'da üçüncü dilim ücretlerde 1.500.000 TL'ye, ücret dışı gelirlerde 1.000.000 TL'ye kadar uygulanır. Hesaplayıcı gelir türünüze göre doğru tarifeyi seçer.</p>
<h3>Hangi gelirler beyan edilir?</h3>
<p>Serbest meslek kazancı, kira geliri ve bazı menkul sermaye iratları yıllık beyanname ile beyan edilir. Bu gelir türleri için <a href="/serbest-meslek-vergisi-hesaplama-2027">serbest meslek</a> ve <a href="/kira-geliri-vergisi-hesaplama-2027">kira geliri</a> hesaplayıcılarını kullanın. Tek işverenden alınan ücretler ise kural olarak stopaj yoluyla vergilendirilir; aylık kesintiler için <a href="/maas-hesaplama-2027">maaş hesaplama</a> aracına bakın.</p>`,
    faq: [
      { q: "Aylık 80.000 TL kazanan yılda ne kadar gelir vergisi öder?", a: "Ücretli olarak aylık 80.000 TL brüt kazanan biri 2026'da, SGK kesintileri ve asgari ücret istisnası düşüldükten sonra yıllık yaklaşık 105 bin TL gelir vergisi öder. Kesin tutar için hesaplayıcıya brüt tutarı girin." },
      { q: "Marjinal vergi oranı nedir?", a: "Kazandığınız bir sonraki liraya uygulanacak orandır; matrahınızın girdiği en üst dilimin oranıdır." },
      { q: "Efektif vergi oranı nedir?", a: "Ödenen toplam verginin brüt gelire oranıdır. Artan oranlı tarife nedeniyle marjinal orandan düşüktür." },
    ],
  },
  {
    slug: "mtv-hesaplama-2027", name: "MTV Hesaplama", short: "Motor hacmi, yaş ve taşıt değerine göre MTV", category: "tasit", icon: "Car", status: "beta", popular: true,
    seoTitle: "MTV Hesaplama 2026-2027 – Motorlu Taşıtlar Vergisi Ne Kadar?",
    seoDescription: "Aracınızın 2026 MTV tutarını motor silindir hacmi, model yılı ve taşıt değerine göre hesaplayın. Elektrikli araçlar, taksitler ve 2027 MTV tahmini.",
    keywords: ["mtv hesaplama", "2026 mtv", "motorlu taşıtlar vergisi", "2027 mtv ne kadar"], guide: "motorlu-tasitlar-vergisi",
    body: `<h2>MTV nasıl hesaplanır?</h2>
<p>Otomobillerin motorlu taşıtlar vergisi 197 sayılı Kanun'a ekli (I) sayılı tarifeye göre üç kritere bağlıdır: <strong>motor silindir hacmi</strong>, <strong>araç yaşı</strong> ve 1 Ocak 2018'den sonra tescil edilen araçlarda <strong>taşıt değeri</strong>. Araç yaşı model yılına göre belirlenir; model yılı içinde bulunulan yıl olan araç 1 yaşında kabul edilir.</p>
<h3>2018 öncesi ve sonrası tescil farkı</h3>
<p>1 Ocak 2018'den önce tescil edilen araçlarda taşıt değeri dikkate alınmaz ve tarifenin ilk değer sütunu uygulanır. Sonraki araçlarda ilk iktisaptaki taşıt değeri (ÖTV matrahı), o yılın tarifesindeki değer dilimleriyle karşılaştırılır.</p>
<h3>Elektrikli araçlar</h3>
<p>Elektrikli otomobillerde silindir hacmi yerine <strong>motor gücü (kW)</strong> esas alınır ve ilgili tarife tutarının <strong>dörtte biri</strong> ödenir. Hibrit araçlar silindir hacmine göre vergilendirilir.</p>
<h3>Ödeme zamanı</h3>
<p>MTV yılda iki eşit taksitle Ocak ve Temmuz aylarında ödenir. Gelecek yıl için tahmini tutarlar <a href="/2027-vergi-artislari">2027 vergi artışları</a> sayfasında senaryolarla yer alır.</p>`,
    faq: [
      { q: "1.6 motor aracın MTV'si ne kadar?", a: "2026'da 1.301–1.600 cm³ arası, 1-3 yaşındaki ve taşıt değeri 309.100 TL'yi aşmayan otomobil için yıllık MTV 10.016 TL'dir. Yaş ve değer dilimine göre tutar değişir." },
      { q: "2027 MTV ne kadar olacak?", a: "2027 yeniden değerleme oranı %27,83 olarak ilan edildi. Cumhurbaşkanı bu oranı düşürebildiğinden 2027 MTV tutarları için düşük, orta ve yüksek senaryolu tahminler sunuyoruz; resmî tarife Aralık sonunda yayımlanır." },
      { q: "MTV ne zaman ödenir?", a: "Ocak ve Temmuz aylarının sonuna kadar iki eşit taksitle ödenir." },
    ],
  },
  {
    slug: "kdv-hesaplama-2027", name: "KDV Hesaplama", short: "KDV dahil / hariç, çok kalemli hesaplama", category: "tuketim", icon: "Receipt", status: "aktif", popular: true,
    seoTitle: "KDV Hesaplama – KDV Dahil ve Hariç Fiyat Hesaplama (%1, %10, %20)",
    seoDescription: "KDV dahil fiyattan KDV hariç tutarı, hariç fiyattan dahil tutarı hesaplayın. %1, %10 ve %20 oranlarıyla çok kalemli toplu KDV hesaplama.",
    keywords: ["kdv hesaplama", "kdv dahil hesaplama", "kdv hariç hesaplama"], guide: "katma-deger-vergisi",
    body: `<h2>KDV dahil ve hariç fiyat</h2>
<p>KDV hariç fiyattan dahil fiyata geçmek için tutar <strong>(1 + KDV oranı)</strong> ile çarpılır. KDV dahil fiyattan hariç fiyatı bulmak için ise tutar aynı katsayıya bölünür. Dahil fiyatı orana çarpıp çıkarmak yaygın bir hatadır: 1.200 TL'nin %20'si 240 TL eder, ama içindeki KDV 200 TL'dir.</p>
<h3>Güncel KDV oranları</h3>
<p>Genel oran %20'dir. Temel gıda ürünlerinin bir kısmı %1, bazı gıda ve hizmetler %10 oranına tabidir. Fatura düzenliyorsanız <a href="/fatura-kdv-hesaplama-2027">fatura ve serbest meslek makbuzu</a> aracını kullanabilirsiniz.</p>`,
    faq: [
      { q: "KDV dahil fiyattan KDV nasıl çıkarılır?", a: "KDV dahil tutar (1 + oran) ile bölünür. Örneğin %20 KDV dahil 1.200 TL'nin KDV hariç tutarı 1.000 TL'dir." },
      { q: "Genel KDV oranı kaçtır?", a: "10 Temmuz 2023'ten bu yana genel KDV oranı %20'dir." },
    ],
  },
  {
    slug: "emlak-vergisi-hesaplama-2027", name: "Emlak Vergisi Hesaplama", short: "Konut, işyeri, arsa ve arazi için yıllık emlak vergisi", category: "gayrimenkul", icon: "Home", status: "aktif",
    seoTitle: "Emlak Vergisi Hesaplama 2026-2027 – Büyükşehir ve Diğer Belediyeler",
    seoDescription: "Konut, işyeri, arsa ve arazi emlak vergisini vergi değeri ve büyükşehir durumuna göre hesaplayın. Taksitler, muafiyet şartları ve 2027 tahmini.",
    keywords: ["emlak vergisi hesaplama", "emlak vergisi 2026", "emlak vergisi oranları"], guide: "emlak-vergisi",
    body: `<h2>Emlak vergisi oranları</h2>
<p>Emlak vergisi, belediyenin belirlediği <strong>vergi değeri</strong> üzerinden alınır. Konutlarda binde 1, işyerlerinde binde 2, arsalarda binde 3, arazilerde binde 1 oranı uygulanır. Büyükşehir belediye sınırları içinde bu oranlar <strong>iki kat</strong> olarak uygulanır.</p>
<h3>Vergi değeri nereden öğrenilir?</h3>
<p>Vergi değeri, belediyenin emlak servisinden veya e-Devlet üzerindeki belediye hizmetlerinden öğrenilebilir. Bu değer piyasa değerinden farklıdır.</p>
<h3>Muafiyet</h3>
<p>Brüt 200 m²'yi aşmayan tek konutu olan emekliler, engelliler, gaziler, şehit yakınları ve hiç geliri olmayanlar belirli şartlarla konutları için sıfır oranla vergilendirilir. Ödeme Mayıs ve Kasım aylarında iki taksitle yapılır. Konut alım-satımında ise <a href="/tapu-harci-hesaplama-2027">tapu harcı</a> ayrıca ödenir.</p>`,
    faq: [
      { q: "Büyükşehirde emlak vergisi oranı kaçtır?", a: "Büyükşehir sınırlarında konutta binde 2, işyerinde binde 4, arsada binde 6, arazide binde 2'dir." },
      { q: "Emlak vergisi ne zaman ödenir?", a: "Birinci taksit Mart–Mayıs, ikinci taksit Kasım ayı sonuna kadar ödenir." },
    ],
  },
  {
    slug: "kurumlar-vergisi-hesaplama-2027", name: "Kurumlar Vergisi Hesaplama", short: "%25 oran ve yurt içi asgari kurumlar vergisi", category: "isletme", icon: "Building2", status: "aktif",
    seoTitle: "Kurumlar Vergisi Hesaplama 2026-2027 – %25 Oran ve Asgari Kurumlar Vergisi",
    seoDescription: "Şirketinizin kurumlar vergisini ticari kâr, KKEG, istisna ve geçmiş yıl zararlarıyla hesaplayın; %10 yurt içi asgari kurumlar vergisi karşılaştırması.",
    keywords: ["kurumlar vergisi hesaplama", "kurumlar vergisi oranı 2026", "asgari kurumlar vergisi"], guide: "kurumlar-vergisi",
    body: `<h2>Kurumlar vergisi oranı</h2>
<p>Kurum kazancı 2023 hesap döneminden itibaren genel olarak <strong>%25</strong>, bankalar ve diğer finans kuruluşlarında <strong>%30</strong> oranında vergilendirilir.</p>
<h3>Yurt içi asgari kurumlar vergisi</h3>
<p>7524 sayılı Kanun ile 2025 hesap döneminden itibaren hesaplanan kurumlar vergisi, indirim ve istisnalar düşülmeden önceki kurum kazancının <strong>%10</strong>'undan az olamaz. Hesaplayıcı iki tutarı karşılaştırır. Bazı istisnalar asgari vergi hesabında da düşülebildiğinden sonuç bir ön değerlendirmedir.</p>
<p>Şirket ortaklarına dağıtılan kâr payları ayrıca stopaja tabidir. Personel maliyetiniz için <a href="/isveren-maliyeti-hesaplama-2027">işveren maliyeti</a> aracını kullanabilirsiniz.</p>`,
    faq: [{ q: "Kurumlar vergisi oranı 2026'da kaç?", a: "Genel oran %25, finans sektörü için %30'dur." }],
  },
  {
    slug: "serbest-meslek-vergisi-hesaplama-2027", name: "Serbest Meslek Kazancı", short: "Hasılat, gider ve stopaj mahsubuyla yıllık vergi", category: "gelir", icon: "Briefcase", status: "aktif",
    seoTitle: "Serbest Meslek Kazancı Vergisi Hesaplama 2026-2027",
    seoDescription: "Serbest meslek kazancınızın yıllık gelir vergisini hasılat ve giderlerinize göre hesaplayın; kesilen %20 stopajın mahsubunu görün.",
    keywords: ["serbest meslek vergisi", "smm vergi hesaplama", "serbest meslek kazancı"], guide: "gelir-vergisi",
    body: `<h2>Serbest meslek kazancı nasıl vergilendirilir?</h2>
<p>Avukat, mali müşavir, doktor, mühendis ve yazılımcı gibi serbest meslek erbabı, yıllık hasılatlarından mesleki giderlerini düşerek bulunan kazanç üzerinden <strong>ücret dışı tarifeye</strong> göre vergilendirilir. İşletmelere kesilen serbest meslek makbuzlarında %20 stopaj yapılır ve bu tutar yıllık beyannamede hesaplanan vergiden mahsup edilir.</p>
<p>Makbuz tutarlarını hesaplamak için <a href="/fatura-kdv-hesaplama-2027">fatura ve SMM hesaplama</a> aracını kullanabilirsiniz.</p>`,
    faq: [{ q: "Serbest meslek makbuzunda stopaj oranı kaçtır?", a: "Genel olarak brüt ücretin %20'sidir." }],
  },
  {
    slug: "kira-geliri-vergisi-hesaplama-2027", name: "Kira Geliri Vergisi", short: "Konut istisnası, götürü/gerçek gider", category: "gayrimenkul", icon: "KeyRound", status: "aktif", popular: true,
    seoTitle: "Kira Geliri Vergisi Hesaplama 2026-2027 – Konut Kira İstisnası",
    seoDescription: "Konut ve işyeri kira gelirinizin 2026 gelir vergisini istisna, götürü gider ve gerçek gider yöntemine göre hesaplayın.",
    keywords: ["kira geliri vergisi hesaplama", "kira istisnası 2026", "500 bin tl kira vergisi"], guide: "gelir-vergisi",
    body: `<h2>Kira geliri vergisi hesaplama adımları</h2>
<ol><li>Yıllık brüt kira tutarı bulunur.</li><li>Konut kira gelirinde şartlar sağlanıyorsa istisna tutarı (2026: 58.000 TL) düşülür.</li><li>Kalan tutardan götürü gider (%15) veya belgeli gerçek giderler düşülür.</li><li>Kalan matrah ücret dışı gelir vergisi tarifesine göre vergilendirilir; kiracının kestiği stopaj mahsup edilir.</li></ol>
<p>İstisnadan yararlanamayanlar: kira gelirini ticari kazancına dahil edenler ve kira, ücret, serbest meslek gibi beyan edilen gelirlerinin toplamı tarifenin üçüncü dilim tutarını aşanlar. Kira sözleşmesinin damga vergisini <a href="/damga-vergisi-hesaplama-2027">damga vergisi hesaplama</a> aracıyla bulabilirsiniz.</p>`,
    faq: [{ q: "500 bin TL kira gelirinin vergisi ne kadar?", a: "2026'da istisnadan yararlanılan ve götürü gider seçilen 500.000 TL konut kira gelirinin matrahı 375.700 TL, vergisi 65.640 TL'dir." }],
  },
  {
    slug: "deger-artis-kazanci-hesaplama-2027", name: "Değer Artış Kazancı", short: "Gayrimenkul ve menkul satış kazancı vergisi", category: "gayrimenkul", icon: "TrendingUp", status: "aktif",
    seoTitle: "Değer Artış Kazancı Vergisi Hesaplama 2026-2027",
    seoDescription: "Gayrimenkul veya hisse satışından doğan değer artış kazancının vergisini Yİ-ÜFE endekslemesi ve istisnayla hesaplayın.",
    keywords: ["değer artış kazancı hesaplama", "ev satış vergisi", "gayrimenkul satış kazancı"], guide: "gelir-vergisi",
    body: `<h2>Değer artış kazancı</h2>
<p>Satın alındıktan sonra <strong>5 yıl içinde</strong> satılan gayrimenkullerden elde edilen kazanç değer artış kazancıdır. 5 yıldan uzun süre elde tutulan gayrimenkulün satışı vergiye tabi değildir.</p>
<p>Alış bedeli, satışın yapıldığı aydan önceki ay ile alımın yapıldığı aydan önceki ay arasındaki <strong>Yİ-ÜFE artışı %10'u aşıyorsa</strong> bu oranda endekslenir. Belirli menkul kıymet satışlarında yıllık istisna (2026: 150.000 TL) uygulanır; gayrimenkul satışlarında bu istisna uygulanmaz.</p>`,
    faq: [{ q: "Ev satışından vergi öder miyim?", a: "Ev 5 yıldan uzun süredir mülkiyetinizdeyse satış kazancı vergilendirilmez. Daha kısa sürede satışta endekslenmiş maliyet üzerinden doğan kazanç beyan edilir." }],
  },
  {
    slug: "veraset-intikal-vergisi-hesaplama-2027", name: "Veraset ve İntikal Vergisi", short: "Miras ve bağış vergisi, istisnalar", category: "gayrimenkul", icon: "Users", status: "beta",
    seoTitle: "Veraset ve İntikal Vergisi Hesaplama 2026-2027 – Miras ve Bağış Vergisi",
    seoDescription: "Miras (veraset) veya bağış (ivazsız intikal) yoluyla geçen malların vergisini 2026 istisna tutarları ve artan oranlı tarifeyle hesaplayın.",
    keywords: ["veraset vergisi hesaplama", "miras vergisi 2026", "intikal vergisi"], guide: "veraset-ve-intikal-vergisi",
    body: `<h2>Veraset ve intikal vergisi nasıl hesaplanır?</h2>
<p>Her mirasçının payına düşen değerden, yakınlık derecesine göre belirlenen istisna tutarı düşülür ve kalan matrah artan oranlı tarifeye göre vergilendirilir. Veraset yoluyla intikallerde oranlar %1–%10, bağış gibi ivazsız intikallerde %10–%30 arasındadır.</p>
<p>2026 istisna ve dilim tutarları ikincil kaynaklardan derlendiği için sonuçlar <strong>doğrulama bekliyor</strong> olarak işaretlenmiştir. Taşınmaz devirlerinde <a href="/tapu-harci-hesaplama-2027">tapu harcını</a> da hesaba katın.</p>`,
    faq: [{ q: "Miras vergisi her mirasçı için ayrı mı hesaplanır?", a: "Evet. İstisna ve tarife her mirasçının kendi payına uygulanır." }],
  },
  {
    slug: "damga-vergisi-hesaplama-2027", name: "Damga Vergisi Hesaplama", short: "Sözleşme, kira sözleşmesi, bordro", category: "isletme", icon: "Stamp", status: "aktif",
    seoTitle: "Damga Vergisi Hesaplama 2026-2027 – Sözleşme ve Kira Sözleşmesi",
    seoDescription: "Sözleşme (binde 9,48), kira sözleşmesi (binde 1,89) ve bordro (binde 7,59) damga vergisini nüsha sayısıyla hesaplayın.",
    keywords: ["damga vergisi hesaplama", "kira sözleşmesi damga vergisi", "sözleşme damga vergisi"], guide: "damga-vergisi",
    body: `<h2>Damga vergisi oranları</h2>
<p>Belirli parayı içeren sözleşmeler binde 9,48, kira sözleşmeleri binde 1,89 (sözleşme süresince ödenecek toplam kira üzerinden), maaş bordroları binde 7,59 oranında damga vergisine tabidir. Her imzalı nüsha ayrı ayrı vergilendirilir.</p>
<p>Kira sözleşmesi imzalıyorsanız kira gelirinizin vergisini <a href="/kira-geliri-vergisi-hesaplama-2027">kira geliri vergisi</a> aracıyla hesaplayabilirsiniz.</p>`,
    faq: [{ q: "Kira sözleşmesi damga vergisi nasıl hesaplanır?", a: "Sözleşme süresince ödenecek toplam kira bedeli binde 1,89 ile çarpılır. 1 yıllık, aylık 20.000 TL kira için 240.000 × 0,00189 = 453,60 TL." }],
  },
  {
    slug: "otv-hesaplama-2027", name: "ÖTV Hesaplama", short: "Oran bazlı ÖTV ve KDV hesabı", category: "tuketim", icon: "Fuel", status: "beta",
    seoTitle: "ÖTV Hesaplama – Özel Tüketim Vergisi ve KDV",
    seoDescription: "Özel tüketim vergisi matrahı ve oranı ile ÖTV ve KDV dahil toplam fiyatı hesaplayın.",
    keywords: ["ötv hesaplama", "araç ötv hesaplama", "özel tüketim vergisi"], guide: "ozel-tuketim-vergisi",
    body: `<h2>ÖTV ve KDV ilişkisi</h2>
<p>ÖTV, vergisiz fiyat (matrah) üzerinden hesaplanır; KDV ise matraha ÖTV eklendikten sonra bulunan tutar üzerinden alınır. Bu nedenle ÖTV oranındaki artış, KDV tutarını da artırır.</p>
<p>Otomobillerde ÖTV oranı motor hacmi ve matrah dilimine göre Cumhurbaşkanı kararıyla belirlenir; bu tarife veri setimizde henüz doğrulanmadığı için araç sınıfı yerine oranı kendiniz girersiniz. Aracınızın yıllık vergisini <a href="/mtv-hesaplama-2027">MTV hesaplama</a> aracıyla bulabilirsiniz.</p>`,
    faq: [{ q: "ÖTV'ye KDV uygulanır mı?", a: "Evet. KDV matrahına ÖTV dahildir." }],
  },
  {
    slug: "ozel-iletisim-vergisi-hesaplama-2027", name: "Özel İletişim Vergisi", short: "Fatura ÖİV ve KDV dağılımı", category: "tuketim", icon: "Smartphone", status: "beta",
    seoTitle: "Özel İletişim Vergisi (ÖİV) Hesaplama",
    seoDescription: "Telefon ve internet faturanızdaki özel iletişim vergisi ve KDV tutarını hizmet bedeli üzerinden hesaplayın.",
    keywords: ["özel iletişim vergisi", "öiv hesaplama"], guide: "ozel-iletisim-vergisi",
    body: `<h2>ÖİV nedir?</h2><p>Elektronik haberleşme hizmetleri üzerinden alınan bir tüketim vergisidir. ÖİV, KDV matrahına dahil edilir. Oran hizmet türüne göre farklılaşabildiğinden sonuç bir yaklaşık hesaplamadır.</p>`,
    faq: [],
  },
  {
    slug: "tapu-harci-hesaplama-2027", name: "Tapu Harcı Hesaplama", short: "Alıcı ve satıcı için %2 + %2", category: "gayrimenkul", icon: "FileSignature", status: "aktif", popular: true,
    seoTitle: "Tapu Harcı Hesaplama 2026-2027 – Alıcı ve Satıcı Payı",
    seoDescription: "Konut ve işyeri alım satımında ödenecek tapu harcını beyan edilen değer üzerinden alıcı ve satıcı için ayrı ayrı hesaplayın.",
    keywords: ["tapu harcı hesaplama", "tapu masrafı 2026"], guide: "harclar",
    body: `<h2>Tapu harcı oranı</h2>
<p>Gayrimenkul satışlarında beyan edilen satış bedeli üzerinden alıcı ve satıcıdan ayrı ayrı <strong>binde 20</strong> (toplam %4) tapu harcı alınır. Beyan edilen değer, belediyenin emlak vergi değerinin altında olamaz. Döner sermaye bedeli ayrıca ödenir.</p>
<p>Satın aldığınız konutun yıllık vergisini <a href="/emlak-vergisi-hesaplama-2027">emlak vergisi hesaplama</a> aracıyla görebilirsiniz.</p>`,
    faq: [{ q: "Tapu harcını kim öder?", a: "Kanunen alıcı ve satıcı ayrı ayrı binde 20 öder; taraflar aksini kararlaştırsa da idareye karşı sorumluluk değişmez." }],
  },
  {
    slug: "pasaport-harci-hesaplama-2027", name: "Pasaport Harcı", short: "Süreye göre pasaport harç tutarları", category: "harc", icon: "Plane", status: "aktif",
    seoTitle: "Pasaport Harcı 2026-2027 – Pasaport Ücreti Ne Kadar?",
    seoDescription: "2026 pasaport harcı tutarlarını süreye göre görün; 2027 tahmini pasaport ücretlerini senaryolarla karşılaştırın.",
    keywords: ["pasaport harcı 2026", "pasaport ücreti", "2027 pasaport harcı"], guide: "harclar",
    body: `<h2>Pasaport harcı</h2><p>Umuma mahsus pasaport harçları 492 sayılı Harçlar Kanunu'na ekli (8) sayılı tarifede süreye göre belirlenir ve her yıl yeniden değerleme oranında (veya Cumhurbaşkanı'nın belirlediği oranda) artırılır. Harca ek olarak pasaport defter bedeli ayrıca alınır. Gelecek yıl tutarları için <a href="/2027-vergi-artislari">2027 tahminlerine</a> bakın.</p>`,
    faq: [],
  },
  {
    slug: "ehliyet-harci-hesaplama-2027", name: "Ehliyet Harcı", short: "Sürücü belgesi harcı sınıflara göre", category: "harc", icon: "IdCard", status: "aktif",
    seoTitle: "Ehliyet Harcı 2026-2027 – Sürücü Belgesi Harç Ücretleri",
    seoDescription: "2026 sürücü belgesi (ehliyet) harçlarını sınıflara göre görün ve 2027 tahminleriyle karşılaştırın.",
    keywords: ["ehliyet harcı 2026", "sürücü belgesi harcı"], guide: "harclar",
    body: `<h2>Sürücü belgesi harcı</h2><p>Sürücü belgesi harçları sınıfa göre farklılaşır. Harca ek olarak kart bedeli ve sağlık raporu gibi masraflar ayrıca ödenir. Araç sahibi olduğunuzda <a href="/mtv-hesaplama-2027">MTV tutarınızı</a> da hesaplayabilirsiniz.</p>`,
    faq: [],
  },
  {
    slug: "telefon-imei-kayit-harci-2027", name: "Telefon (IMEI) Kayıt Harcı", short: "Yurt dışından getirilen telefon harcı", category: "harc", icon: "Smartphone", status: "aktif",
    seoTitle: "IMEI Kayıt Harcı 2026-2027 – Yurt Dışından Telefon Getirme Ücreti",
    seoDescription: "Yurt dışından getirilen cep telefonları için 2026 IMEI kayıt harcını ve 2027 tahmini tutarı görün.",
    keywords: ["imei kayıt ücreti 2026", "yurt dışı telefon harcı"], guide: "harclar",
    body: `<h2>IMEI kayıt harcı</h2><p>Yurt dışından yolcu beraberinde getirilen cep telefonlarının Türkiye'deki hatlarla kullanılabilmesi için cihaz kayıt harcı ödenir. Harç 120 gün içinde ödenmelidir ve 3 yılda bir cihaz için kayıt hakkı tanınır.</p>`,
    faq: [],
  },
  {
    slug: "isveren-maliyeti-hesaplama-2027", name: "İşveren Maliyeti", short: "Toplam personel maliyeti ve teşvikler", category: "isletme", icon: "Building", status: "aktif",
    seoTitle: "İşveren Maliyeti Hesaplama 2026-2027 – Toplam Personel Maliyeti",
    seoDescription: "Brüt ücretten işverenin toplam personel maliyetini SGK işveren hissesi, işsizlik primi ve prim indirimiyle hesaplayın.",
    keywords: ["işveren maliyeti hesaplama", "personel maliyeti 2026"], guide: "gelir-vergisi",
    body: `<h2>İşveren maliyeti</h2><p>Toplam maliyet; brüt ücret, SGK işveren hissesi ve %2 işsizlik sigortası işveren priminden oluşur. Prim borcu bulunmayan işverenler Hazine destekli prim indiriminden yararlanabilir. Çalışanın eline geçecek tutarı <a href="/maas-hesaplama-2027">maaş hesaplama</a> aracında görebilirsiniz.</p>`,
    faq: [],
  },
  {
    slug: "fatura-kdv-hesaplama-2027", name: "Fatura ve SMM Hesaplama", short: "Çok kalemli fatura, serbest meslek makbuzu", category: "isletme", icon: "FileText", status: "aktif",
    seoTitle: "Fatura KDV Hesaplama ve Serbest Meslek Makbuzu (SMM) Hesaplama",
    seoDescription: "Çok kalemli faturanın KDV dağılımını ve serbest meslek makbuzunun stopaj, KDV ve tahsil edilecek tutarını hesaplayın.",
    keywords: ["fatura kdv hesaplama", "smm hesaplama", "serbest meslek makbuzu hesaplama"], guide: "katma-deger-vergisi",
    body: `<h2>Serbest meslek makbuzu</h2><p>İşletmelere düzenlenen makbuzda brüt ücret üzerinden %20 gelir vergisi stopajı kesilir ve KDV eklenir. Tahsil edilecek tutar: brüt ücret − stopaj + KDV. Yıllık vergi yükünüz için <a href="/serbest-meslek-vergisi-hesaplama-2027">serbest meslek kazancı</a> aracını kullanın.</p>`,
    faq: [],
  },
];

export const calcBySlug = (slug: string) => CALCULATORS.find((c) => c.slug === slug);

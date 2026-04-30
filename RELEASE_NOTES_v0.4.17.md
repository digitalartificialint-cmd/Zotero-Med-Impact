# Zotero Med-Impact v0.4.17

Zotero Med-Impact, Zotero 8+ için geliştirilmiş bir bibliyometri ve dergi metrikleri eklentisidir. Seçili Zotero kayıtlarında DOI, ISSN ve dergi adı üzerinden atıf bilgisi, dergi metrikleri ve quartile etiketleri üretir.

Bu sürümde sağ tık menüsündeki tekrar eden öğeler düzeltilmiş, Zotero 8 item context menüsü kararlı hale getirilmiş ve SCImago güncelleme akışı manuel kullanıma uygun biçimde sadeleştirilmiştir.

## Kurulum

1. GitHub Release bölümünden `zotero-med-impact-0.4.17.xpi` dosyasını indirin.
2. Zotero 8 içinde `Tools > Add-ons` ekranını açın.
3. Dişli menüsünden `Install Add-on From File...` seçin.
4. `zotero-med-impact-0.4.17.xpi` dosyasını seçin.
5. Zotero yeniden başlatma isterse yeniden başlatın.

## Ana Özellikler

- DOI tabanlı makale atıf bilgisini OpenAlex ve Crossref üzerinden zenginleştirir.
- Clarivate WoS/JCR API anahtarı girildiyse JCR metriklerini kullanır.
- Elsevier Scopus API anahtarı girildiyse Scopus Serial Title metriklerini kullanır.
- Yerel SCImago/CSV quartile dosyasını açık kaynak fallback veri kaynağı olarak kullanır.
- Zotero sağ tık menüsüne iki işlem ekler:
  - `Dergi Metriklerini Getir`
  - `Quartile Uygula`
- Zotero `Tools/Araçlar` menüsüne metrik, CSV ve API ayar komutları ekler.
- Zotero item listesine özel kolonlar ekler:
  - `Quartile`
  - `JCR IF`
  - `JCR Q`
  - `CiteScore`
  - `Scopus Q`
  - `SJR`
  - `Impact / Metrik`
  - `Metrik Kaynağı`
- Türkçe ve İngilizce arayüz metinleri içerir.

## Sağ Tık Menüsü Nasıl Kullanılır?

Zotero kütüphanesinde bir veya daha fazla makale seçin ve sağ tıklayın.

`Dergi Metriklerini Getir`:
- Seçili kayıtlar için DOI, ISSN ve dergi bilgilerini kullanarak metrikleri getirir.
- OpenAlex/Crossref, JCR, Scopus ve yerel CSV kaynaklarından elde edilen bilgileri Zotero tag alanlarına işler.
- Örnek tag çıktıları:
  - `Citations: 132`
  - `Journal Impact (OpenAlex ratio): 36.28`
  - `Journal Works: 336015`
  - `Metric Source: Local CSV`
  - `Quartile: Q1`
  - `JCR Impact Factor: ...`
  - `Scopus CiteScore: ...`

`Quartile Uygula`:
- Seçili kayıtlar için yalnızca quartile bilgisi uygulamaya odaklanır.
- Öncelik sırası mevcut API/CSV durumuna göre belirlenir.
- DOI veya metrik çekme yerine hızlı quartile etiketleme için kullanılabilir.

## Tools/Araçlar Menüsü

`Dergi Metriklerini Getir (Seçili Kayıt)`:
- Sağ tıktaki metrik çekme işleminin Tools menüsündeki karşılığıdır.

`Seçili Kayıtlara Yerel CSV Quartile Uygula`:
- Seçili kayıtlara yerel CSV dosyasından quartile uygular.

`SCImago Quartile Güncelle`:
- Varsayılan tarayıcıda SCImago export sayfasını açar:
  - https://www.scimagojr.com/journalrank.php?out=xls
- Eklenti bu dosyayı otomatik indirmez.
- Dosyayı kullanıcı manuel indirir.

`Quartile CSV Dosyası Seç`:
- Manuel indirilen SCImago/CSV dosyasını seçmek için kullanılır.
- Seçilen dosya yolu Zotero tercihlerine yerel olarak kaydedilir.
- Bu sürümde ayrı `SCImago Quartile Dosyası Seç` menüsü kaldırılmıştır; dosya seçimi için bu mevcut seçenek kullanılır.

`Quartile CSV Yolunu Göster`:
- Kullanımdaki CSV dosya yolunu gösterir.

`Quartile CSV Ayarını Temizle`:
- CSV dosya yolunu Zotero tercihlerinden siler.

`Clarivate WoS/JCR API Anahtarı Gir`:
- Clarivate API anahtarını yerel Zotero tercihlerine kaydeder.

`Elsevier Scopus API Anahtarı Gir`:
- Elsevier/Scopus API anahtarını yerel Zotero tercihlerine kaydeder.

`Elsevier InstToken Gir (Opsiyonel)`:
- Kurumsal erişim gerektiren Elsevier entegrasyonları için opsiyonel InstToken değerini kaydeder.

`API Ayar Durumunu Göster`:
- Clarivate, Scopus, InstToken ve CSV ayarlarının dolu/boş durumunu gösterir.

`API Ayarlarını Temizle`:
- Kaydedilmiş Clarivate, Scopus ve InstToken değerlerini temizler.

## Veri Önceliği

Eklenti metrik ve quartile üretirken mevcut veriye göre şu kaynaklardan yararlanır:

1. DOI üzerinden OpenAlex/Crossref ile makale ve ISSN bilgisi çözülür.
2. Clarivate/JCR API anahtarı varsa JCR metrikleri alınır.
3. Elsevier/Scopus API anahtarı varsa Scopus metrikleri alınır.
4. Yerel SCImago/CSV dosyası varsa açık kaynak quartile fallback olarak kullanılır.
5. Quartile etiketi üretiminde yerel CSV standart açık kaynak kaynak olarak kullanılabilir; API verisi girilmişse JCR/Scopus bilgileri de tag ve kolonlara yansıtılır.

## SCImago CSV Dosyası Nasıl İndirilir?

1. Zotero içinde `Tools/Araçlar > SCImago Quartile Güncelle` seçeneğine tıklayın.
2. Tarayıcıda SCImago export/download sayfası açılır:
   - https://www.scimagojr.com/journalrank.php?out=xls
3. Dosyayı bilgisayarınıza manuel indirin.
4. Zotero içinde `Tools/Araçlar > Quartile CSV Dosyası Seç` seçeneğine tıklayın.
5. İndirdiğiniz SCImago dosyasını seçin.
6. Bundan sonra `Quartile Uygula` veya `Dergi Metriklerini Getir` işlemleri yerel CSV eşlemesini kullanabilir.

CSV dosyasında en az bir ISSN kolonu ve quartile kolonu bulunmalıdır. Desteklenen başlık örnekleri:

- `issn`
- `issn1`
- `issn 1`
- `e-issn`
- `eissn`
- `best quartile`
- `quartile`

Örnek:

```csv
Title,ISSN,E-ISSN,Best Quartile
Journal A,1234-5678,8765-4321,Q1
Journal B,1111-2222,,Q2
```

## API Anahtarları Nasıl Alınır?

### Clarivate WoS/JCR

Kullanım amacı:
- JCR Impact Factor
- JCR Quartile
- Web of Science/JCR tabanlı dergi metrikleri

Nereden alınır:
- Clarivate Developer Portal: https://developer.clarivate.com/
- Web of Science API sayfası: https://developer.clarivate.com/apis/wos

Genel adımlar:
1. Clarivate Developer Portal hesabı açın veya kurumsal hesabınızla giriş yapın.
2. Bir uygulama kaydı oluşturun.
3. Kurum aboneliğinize uygun Web of Science/JCR API erişimi için başvurun.
4. API key aldıktan sonra Zotero içinde `Tools/Araçlar > Clarivate WoS/JCR API Anahtarı Gir` menüsüne girin.

Not:
- Clarivate erişimi genellikle kurum aboneliği ve onay gerektirir.
- API erişim hakları kurum sözleşmesine göre değişebilir.

### Elsevier Scopus

Kullanım amacı:
- Scopus CiteScore
- Scopus Quartile
- SJR
- SNIP
- Scopus Serial Title verileri

Nereden alınır:
- Elsevier Developer Portal: https://dev.elsevier.com/
- Scopus API dokümanı: https://dev.elsevier.com/documentation/ScopusAPI
- API authentication dokümanı: https://dev.elsevier.com/tecdoc_api_authentication.html

Genel adımlar:
1. Elsevier Developer Portal hesabı açın.
2. API key talep edin.
3. Scopus erişimi kurum aboneliğinize bağlıysa kurumsal ağ veya yetkili hesap üzerinden işlem yapın.
4. API key değerini Zotero içinde `Tools/Araçlar > Elsevier Scopus API Anahtarı Gir` menüsüne girin.
5. Kurumunuz InstToken gerektiriyorsa `Elsevier InstToken Gir (Opsiyonel)` menüsünden token değerini girin.

Not:
- Elsevier API erişimi ürün aboneliği, kullanım amacı ve kurum politikasına göre değişebilir.
- InstToken her kullanıcı için zorunlu değildir.

### OpenAlex

Kullanım amacı:
- DOI üzerinden çalışma kaydı bulma
- Atıf sayısı
- Dergi/source bilgisi
- ISSN çözümleme

Dokümantasyon:
- OpenAlex Developers: https://developers.openalex.org/api-reference/introduction
- Rate limits/authentication: https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication

Not:
- Bu eklenti sürümünde OpenAlex için ayrı bir kullanıcı API key ayarı yoktur; mevcut OpenAlex entegrasyonu eklentinin yerleşik DOI sorgu akışında kullanılır.
- OpenAlex politikaları değişebildiği için yüksek hacimli kullanımda güncel OpenAlex dokümanlarını kontrol edin.

### Crossref

Kullanım amacı:
- DOI metadata
- ISSN listesi
- Yayın metadata doğrulaması
- Crossref `is-referenced-by-count` alanı

Dokümantasyon:
- Crossref REST API: https://www.crossref.org/documentation/retrieve-metadata/rest-api/

Not:
- Crossref REST API kamuya açık metadata sağlar.
- Eklenti Crossref'i DOI ve ISSN çözümleme için yardımcı kaynak olarak kullanır.

## Gizlilik ve Yerel Saklama

- API anahtarları Zotero tercihlerinde yerel olarak saklanır.
- SCImago/CSV dosya yolu Zotero tercihlerinde yerel olarak saklanır.
- Eklenti API anahtarlarını GitHub'a veya harici bir eklenti sunucusuna göndermez.
- API istekleri ilgili sağlayıcı servislerine yapılır: Clarivate, Elsevier, OpenAlex, Crossref.

## Bu Sürümde Öne Çıkan Düzeltmeler

- Zotero 8 sağ tık menüsünde `Dergi Metriklerini Getir` ve `Quartile Uygula` tekrarlarının oluşması engellendi.
- Sağ tık menüsü `zotero-itemmenu` popup açılışında tek yönetilen komut çifti olacak şekilde düzenlendi.
- `SCImago Quartile Dosyası Seç` ayrı menüsü kaldırıldı.
- SCImago için tek özel komut bırakıldı: `SCImago Quartile Güncelle`.
- CSV seçimi için mevcut `Quartile CSV Dosyası Seç` akışı korunur.

## Uyumluluk

- Zotero 8.0 ve üzeri
- Windows üzerinde test akışı yapılmıştır.
- Zotero 6/7 öncesi XML/XUL overlay yapısı kullanılmaz.
- Menü entegrasyonunda Zotero 8 modern eklenti API'leri kullanılır.

## Bilinen Sınırlar

- SCImago dosyası otomatik indirilmez; kullanıcı manuel indirip `Quartile CSV Dosyası Seç` ile tanımlar.
- Bu sürüm SCImago dosyasını release sırasında parse etmez; parsing mevcut yerel CSV quartile akışında yapılır.
- API sağlayıcılarının limit, lisans ve erişim kuralları kullanıcı/kumrum hesabına bağlıdır.
- OpenAlex için ayrı API key ayar ekranı bu sürümde yoktur.

## Release Asset

- `zotero-med-impact-0.4.17.xpi`

## Kaynaklar

- SCImago Journal Rankings: https://www.scimagojr.com/journalrank.php
- SCImago export link: https://www.scimagojr.com/journalrank.php?out=xls
- Clarivate Developer Portal: https://developer.clarivate.com/
- Clarivate Web of Science APIs: https://developer.clarivate.com/apis/wos
- Elsevier Developer Portal: https://dev.elsevier.com/
- Elsevier Scopus API: https://dev.elsevier.com/documentation/ScopusAPI
- Elsevier API authentication: https://dev.elsevier.com/tecdoc_api_authentication.html
- OpenAlex API: https://developers.openalex.org/api-reference/introduction
- Crossref REST API: https://www.crossref.org/documentation/retrieve-metadata/rest-api/

